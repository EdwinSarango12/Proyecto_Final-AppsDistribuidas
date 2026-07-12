# Imagen del MASTER: MySQL 8 + configuración de binlog/GTID + esquema inicial.
FROM mysql:8.0

# Configuración específica del master (server-id, log-bin, gtid...).
COPY my.cnf /etc/mysql/conf.d/master.cnf

# Scripts SQL que la imagen oficial ejecuta automáticamente SOLO en la
# primera inicialización (crea esquema, usuarios y datos semilla).
COPY init/ /docker-entrypoint-initdb.d/

# MySQL exige que los archivos de config no sean escribibles por "otros".
RUN chmod 0644 /etc/mysql/conf.d/master.cnf

EXPOSE 3306
