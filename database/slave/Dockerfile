# Imagen del SLAVE: MySQL 8 + configuración de solo-lectura/GTID.
# NO lleva init SQL: el esquema y los datos llegan por replicación desde el master.
FROM mysql:8.0

COPY my.cnf /etc/mysql/conf.d/slave.cnf

RUN chmod 0644 /etc/mysql/conf.d/slave.cnf

EXPOSE 3306
