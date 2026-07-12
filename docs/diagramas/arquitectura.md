# Diagrama de Arquitectura

Diagrama en formato **Mermaid** (se renderiza en GitHub / VS Code). Exportar a PNG
para el informe si se requiere una imagen.

```mermaid
flowchart TB
    U["👤 Usuario / Navegador"]

    subgraph LB["Balanceador de carga"]
        NGINX["NGINX :80<br/>weighted round-robin 3:2:1"]
    end

    subgraph NODOS["Nodos de aplicación (misma imagen · 3 réplicas)"]
        A1["app1 · nodo1<br/>Express + React"]
        A2["app2 · nodo2<br/>Express + React"]
        A3["app3 · nodo3<br/>Express + React"]
    end

    subgraph BD["Base de datos (replicación Master-Slave)"]
        M[("db-master<br/>server-id=1 · log-bin · GTID<br/>ESCRITURAS")]
        S[("db-slave<br/>server-id=2 · read_only<br/>LECTURAS")]
    end

    ADMIN["🛠️ phpMyAdmin :8081<br/>Interfaz web de BD"]

    U -->|HTTP :80| NGINX
    NGINX -->|weight=3| A1
    NGINX -->|weight=2| A2
    NGINX -->|weight=1| A3

    A1 -->|writes| M
    A2 -->|writes| M
    A3 -->|writes| M
    A1 -.->|reads| S
    A2 -.->|reads| S
    A3 -.->|reads| S

    M ==>|replicación GTID| S
    ADMIN --> M

    classDef db fill:#1a4ff5,stroke:#0a1424,color:#fff;
    classDef node fill:#eef4ff,stroke:#1a4ff5,color:#141f57;
    class M,S db;
    class A1,A2,A3 node;
```

## Redes y volúmenes

```mermaid
flowchart LR
    subgraph frontend-net
        NGINX --- A1 & A2 & A3
        ADMIN2["phpMyAdmin"]
    end
    subgraph backend-net
        A1 & A2 & A3 --- MASTER[("db-master")]
        MASTER --- SLAVE[("db-slave")]
        SETUP["db-replica-setup (one-shot)"] --- SLAVE
        ADMIN2 --- MASTER
    end
    MASTER -.-> V1[["vol: master-data"]]
    SLAVE  -.-> V2[["vol: slave-data"]]
```
