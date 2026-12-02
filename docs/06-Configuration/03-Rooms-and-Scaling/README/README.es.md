# 06-3 · Salas y escalado

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← 06-2 · Desplegar el juego](../../02-Deploy-Game/README/README.es.md) · Siguiente: [06-4 · Docker e independiente →](../../04-Docker-Standalone/README/README.es.md)

La parte divertida de la edición Kubernetes: cada reserva es un Pod real. Esta página muestra cómo observarlos, dónde acaban, cómo cambiar los límites y cómo probar con varios jugadores.

## Contenido

- [Observa cómo nace un Pod de sala](#observa-cómo-nace-un-pod-de-sala)
- [¿Dónde se ejecutan las salas?](#dónde-se-ejecutan-las-salas)
- [¿Cuántas salas caben?](#cuántas-salas-caben)
- [Cambia el límite de salas](#cambia-el-límite-de-salas)
- [Salas sin Pods](#salas-sin-pods)
- [Prueba con varios jugadores](#prueba-con-varios-jugadores)
- [Saca un worker para mantenimiento](#saca-un-worker-para-mantenimiento)
- [Añade otro worker](#añade-otro-worker)
- [Limpia las salas](#limpia-las-salas)

## Observa cómo nace un Pod de sala

Abre dos ventanas SSH a `kube-cp`.

```bash
# ventana 1
kubectl -n escape-rooms get pods -o wide -w
# ventana 2
kubectl -n escape-system logs deploy/escape-lobby -f
```

Ahora reserva *The Girl in the High Tower* (La chica de la torre alta) en el navegador. En la ventana 1:

```text
NAME                 READY   STATUS              NODE
room-tower-3fa9c1    0/1     Pending             <none>
room-tower-3fa9c1    0/1     ContainerCreating   kube-w2
room-tower-3fa9c1    1/1     Running             kube-w2       ← ahora aparece la imagen en el navegador
...
room-tower-3fa9c1    1/1     Terminating         kube-w2       ← escapaste o saliste
```

Mira dentro de un Pod de sala:

```bash
kubectl -n escape-rooms get pod room-tower-3fa9c1 -o yaml | less     # la especificación que generó el vestíbulo
kubectl -n escape-rooms get pods -L theme,player                     # etiquetas: theme, player (con hash)
kubectl -n escape-rooms logs room-tower-3fa9c1
```

## ¿Dónde se ejecutan las salas?

El vestíbulo construye cada Pod de sala con estas reglas de ubicación (`server/sessions.py`, `_pod_manifest`):

| Regla | Efecto |
|---|---|
| afinidad de nodo **required**: `escape.io/image In [ready]` | solo nodos que tienen la imagen |
| antiafinidad de Pod **preferred** (weight 50) sobre `kubernetes.io/hostname` | repartir las salas entre nodos cuando sea posible |
| toleration para `node-role.kubernetes.io/control-plane` | `kube-cp` también puede recibir salas |

```bash
kubectl get nodes -L escape.io/image
kubectl -n escape-rooms get pods -o wide        # columna NODE
```

¿Quieres salas **solo en los workers**? Quita la etiqueta del plano de control:

```bash
kubectl label node kube-cp escape.io/image-
```

(El vestíbulo en sí se queda en `kube-cp` por su propio `nodeSelector`.)

## ¿Cuántas salas caben?

Cada sala pide **20m de CPU** y **32 Mi** de memoria (limit 128 Mi). El scheduler solo mira las requests:

| Nodo | Asignable (ejemplo) | Salas por CPU | Salas por memoria |
|---|---|---|---|
| worker de 2 vCPU y 4 GB | ~1900m, ~3.5 Gi | ~90 | ~100 |

En la práctica, el límite del vestíbulo (`ESCAPE_MAX_ROOMS`, **12** por defecto) se alcanza mucho antes.

```bash
kubectl describe node kube-w1 | sed -n '/Allocated resources/,/Events/p'
kubectl top pods -n escape-rooms          # necesita metrics-server (no viene instalado por defecto)
```

## Cambia el límite de salas

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_MAX_ROOMS=30
kubectl -n escape-system rollout status deployment/escape-lobby
```

O edita `k8s/escape.yaml` y haz `kubectl apply -f k8s/escape.yaml` para que el cambio sobreviva al siguiente despliegue.

> [!WARNING]
> Cambiar una variable de entorno **reinicia el vestíbulo**. Las partidas en curso se guardan en la memoria del vestíbulo, así que terminan. Hazlo cuando nadie esté jugando y luego elimina las salas sobrantes: `kubectl -n escape-rooms delete pod -l app=escape-room`.

Cuando se alcanza el límite, las reservas nuevas **siguen funcionando**: se ejecutan dentro del proceso del vestíbulo en vez de en un Pod (el Panel de salas las muestra como `(local)`). No se rechaza a nadie.

## Salas sin Pods

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_SESSION_PODS=0
```

Ahora todas las salas se ejecutan dentro del vestíbulo, igual que en la edición independiente. Vuelve a ponerlo en `1` para usar Pods otra vez. Es útil para comparar: el mismo juego, con y sin un Pod por jugador.

## Prueba con varios jugadores

Puedes ser varios jugadores en un mismo PC:

1. Abre `http://192.168.126.100/` en una ventana normal y entra como `alice`.
2. Abre una **ventana privada** (u otro navegador) y entra como `bob`.
3. `alice` reserva un tema; apunta el **código para unirse** (*Código*) arriba a la derecha.
4. `bob`: *Vestíbulo → Temas → Unirse a un amigo* → código → **Unirse**.

Solo existe **un** Pod de sala para el grupo:

```bash
kubectl -n escape-rooms get pods      # un Pod, dos jugadores
```

Abre un candado como `alice`: `bob` lo ve en unos 0,3 segundos. Sal como `bob`: el Pod sigue en marcha para `alice`. Sal como `alice`: el Pod se elimina.

Para tener varias salas *separadas*, usa más ventanas privadas con apodos distintos y reserva sin código. Observa cómo se reparten entre los nodos.

## Saca un worker para mantenimiento

```bash
kubectl cordon kube-w1                 # ningún Pod nuevo allí
kubectl label node kube-w1 escape.io/image-
# … espera a que terminen las partidas en kube-w1, o bien:
kubectl -n escape-rooms delete pod --field-selector spec.nodeName=kube-w1
# … mantenimiento …
kubectl uncordon kube-w1
kubectl label node kube-w1 escape.io/image=ready
```

Los Pods de sala usan `restartPolicy: Never` y no los gestiona ningún Deployment, así que un Pod de sala eliminado **no se vuelve a crear**: esa partida termina. Es intencionado: una sala pertenece a una reserva.

## Añade otro worker

1. Crea una cuarta VM (`kube-w3`, p. ej. `192.168.126.13`) y añádela a `cluster/01-node-prep/hosts.add` en cada nodo.
2. Ejecuta en ella las Partes 1–3 de [06-1 · Montaje del clúster](../../01-Cluster-Setup/README/README.es.md) y haz `kubeadm join`.
3. Vuelve a ejecutar `bash scripts/build-and-deploy.sh`: copia la imagen a **cada** nodo de `kubectl get nodes` y lo etiqueta.

## Limpia las salas

```bash
kubectl -n escape-rooms get pods
kubectl -n escape-rooms delete pod -l app=escape-room          # todas las salas (las partidas en curso terminan)
kubectl -n escape-rooms delete pod --field-selector=status.phase=Failed
```

Rara vez lo necesitarás: las salas se eliminan cuando termina una partida, el reaper del vestíbulo quita las sesiones abandonadas y cada Pod de sala tiene `activeDeadlineSeconds` = tiempo límite + 30 minutos como última red de seguridad. Detalles: [07 · Sesiones](../../../07-Sessions/README/README.es.md).

---

Siguiente: [06-4 · Docker e independiente →](../../04-Docker-Standalone/README/README.es.md)
