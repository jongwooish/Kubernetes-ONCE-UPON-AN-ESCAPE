# 06 · Configuración

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Anterior: [05 · Arquitectura](../../05-Architecture/README/README.es.md) · Siguiente: [07 · Sesiones →](../../07-Sessions/README/README.es.md)

Guías paso a paso para ejecutar el juego por tu cuenta. Elige un camino:

```mermaid
flowchart LR
  A{¿Cómo quieres ejecutarlo?} -- "Clúster de Kubernetes<br>aprender K8s" --> C1[01 Montaje del clúster] --> C2[02 Desplegar el juego] --> C3[03 Salas y escalado]
  A -- "Docker / Podman<br>en una sola máquina" --> D[04 Docker e independiente]
  C3 --> T[05 Temas propios]
  D --> T
  T --> S[06 Referencia de ajustes]
```

| | Guía | Tiempo | Qué harás |
|---|---|---|---|
| 1 | [01 · Montaje del clúster](../01-Cluster-Setup/README/README.es.md) | 60–90 min | montar un clúster kubeadm de 3 nodos en VMware Workstation: Debian 13, containerd, Kubernetes 1.34, Calico, MetalLB |
| 2 | [02 · Desplegar el juego](../02-Deploy-Game/README/README.es.md) | 10–20 min | construir la imagen, copiarla a cada nodo, desplegar el vestíbulo, abrir `http://192.168.126.100/` |
| 3 | [03 · Salas y escalado](../03-Rooms-and-Scaling/README/README.es.md) | 15 min | ver cómo aparecen Pods de sala en los workers, cambiar límites, probar el cooperativo, limpiar |
| 4 | [04 · Docker e independiente](../04-Docker-Standalone/README/README.es.md) | 5 min | ejecutar la misma imagen con Docker / Podman o con Python a secas, sin Kubernetes |
| 5 | [05 · Temas propios](../05-Custom-Themes/README/README.es.md) | 30 min+ | escribir el JSON de tu propio tema y cargarlo con un ConfigMap |
| 6 | [06 · Referencia de ajustes](../06-Settings-Reference/README/README.es.md) | — | cada variable de entorno, puerto, ruta y valor que depende del host |

## Qué necesitas

| | Camino Kubernetes | Camino Docker |
|---|---|---|
| PC anfitrión | Windows 10/11 con **VMware Workstation** (la versión Pro es gratuita para uso personal), 16 GB de RAM recomendados | cualquier SO con Docker o Podman |
| VMs | 3 × Debian 13 (mira [01](../01-Cluster-Setup/README/README.es.md#las-tres-máquinas-virtuales)) | — |
| Internet | sí (paquetes, imágenes de contenedor, recursos 3D) | sí |
| Archivo de lanzamiento | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | el mismo zip, o [`…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) |

## Qué hay dentro del zip de Kubernetes

```text
once-upon-an-escape/
├── cluster/        01-node-prep … 06-test — scripts para montar el clúster
├── k8s/            escape.yaml — namespaces, RBAC, Deployment del vestíbulo, Service LoadBalancer
├── scripts/        build-and-deploy.sh, fetch_assets.py
├── examples/       custom-theme/lantern.json — un tema propio pequeño
├── server/ web/ data/
├── Dockerfile  .dockerignore
└── README.md
```

## Valores que dependen del host: cámbialos primero

| Valor | Laboratorio del autor | Dónde |
|---|---|---|
| Subred de las VMs (VMnet8) | `192.168.126.0/24`, puerta de enlace `.2` | `cluster/01-node-prep/hosts.add`, `interfaces.*` |
| IPs de los nodos | `.10` kube-cp, `.11` kube-w1, `.12` kube-w2 | los mismos archivos + `cluster/03-kubernetes/kubeadm-config.yaml` |
| Pool de MetalLB | `192.168.126.100-120` | `cluster/05-metallb/metallb-pool.yaml` |
| IP del juego | `192.168.126.100` | `k8s/escape.yaml` (`metallb.universe.tf/loadBalancerIPs`) |
| Interfaz de red | `ens33` | `cluster/01-node-prep/interfaces.*` |
| Nodo del vestíbulo | `kube-cp` | `k8s/escape.yaml` (`nodeSelector`) |

[Cómo encontrar tu subred →](../01-Cluster-Setup/README/README.es.md#comprueba-primero-tu-subred)

---

Siguiente: [01 · Montaje del clúster →](../01-Cluster-Setup/README/README.es.md)
