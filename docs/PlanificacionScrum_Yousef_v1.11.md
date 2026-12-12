# Plan de equipo Scrum · Gestor de facturas Turbine

**Planificación del proyecto**

Equipo de 7 personas · 6 sprints · proyecto teórico de análisis y diseño de software

| **Proyecto** | Gestor de facturas Turbine (diseño teórico) |
|---|---|
| **Cliente / stakeholder principal** | Turbine H · Alejandro Ruiz |
| **Product Owner** | *Nestor Rodriguez* |
| **Scrum Master** | *Yousef AL Haidar* |
| **Fecha de inicio / fin** | 30/09/2026 – 15/12/2026 |
| **Duración del sprint** | S1–S2: 10 días (hasta la exposición del 20/10) · S3–S4: 16 días · S5: 3 días (hasta la exposición del 24/11) · S6: 3 semanas |
| **Número de sprints** | 6 + Sprint 0 de preparación |
| **Versión del documento** | 1.11 · 12/12/2026 |

### Contenido

1. Visión y objetivos
2. Equipo y roles
3. Reparto de trabajo por miembro
4. Acuerdos de equipo (Working Agreement)
5. Definiciones: Ready, Done, historias y estimación
6. Product Backlog
7. Hoja de ruta y entregables
8. Eventos Scrum y calendario
9. Capacidad del equipo
10. Fichas de sprint (Sprint 1 a 6)
11. Seguimiento: tablero, burndown y velocidad
12. Impedimentos, riesgos y decisiones
13. Sprint Review y Retrospectiva
14. Partes interesadas y comunicación

Anexos: checklists, glosario y fuentes

# Control de versiones

| **Versión** | **Fecha** | **Autor/a** | **Cambios** |
|---|---|---|---|
| 1.0 | 30/09/2026 | Yousef Al Haidar | Versión inicial del plan de equipo. |
| 1.1 | 07/10/2026 | Yousef Al Haidar | Adaptación a proyecto teórico de análisis y diseño: se eliminan alcance y supuestos; se adaptan roles, RACI, fichas, definiciones, backlog y hoja de ruta. |
| 1.2 | 14/10/2026 | Yousef Al Haidar | Sprints 1 y 2 ajustados al primer parcial (20/10); nueva filosofía de trabajo con versiones temporales y archivos finales; canales de comunicación; preparación de la exposición. |
| 1.6 | 18/10/2026 | Yousef AL Haidar | Cierre de los Sprints 1 y 2: capacidad, seguimiento (burndown y velocidad), impedimentos, riesgos, decisiones, actas de Review, Retrospectiva, acciones de mejora y plan de comunicación. |
| 1.7 | 21/10/2026 | Yousef Al Haidar | Planificación del Sprint 3 (Sprint Backlog y carga por miembro). |
| 1.8 | 06/11/2026 | Yousef Al Haidar | Cierre del Sprint 3 (diagrama de clases y diagrama de componentes); feedback del primer parcial; nuevas fechas por los exámenes; planificación de los Sprints 4 y 5. |
| 1.9 | 24/11/2026 | Yousef Al Haidar | Cierre de los Sprints 4 y 5: diagrama Entidad-Relación, diagramas de secuencia, correcciones del primer parcial, planteamiento de la demo, guía para exponer y exposición del 24/11. |
| 1.10 | 10/12/2026 | Yousef Al Haidar | Planificación del Sprint 6 según la guía de la tercera entrega (interfaz gráfica, patrones de diseño con nuevo diagrama de clases, manual de usuario, demo con IA como extra); nuevas historias H-020 a H-023; demo terminada (H-019); feedback de la exposición del 24/11; burndown del S6 hasta el 10/12. |
| 1.11 | 12/12/2026 | Yousef Al Haidar | Cierre del Sprint 6: interfaz gráfica, patrones de diseño con el nuevo diagrama de clases y manual de usuario terminados (11/12); presentación preparada (12/12); burndown, velocidad, indicadores, Review y retrospectiva del S6 y del proyecto; fechas del S6 actualizadas. |

# 1. Visión y objetivos


**Visión:** Turbine H necesita un gestor de facturación interno, Factugest es una aplicación web que emite, envía y hace el seguimiento de facturas puntuales y recurrentes y de sus cobros. A diferencia de soluciones genéricas como Holded, se centra en la operativa de Turbine: pocos clics, uso desde cualquier dispositivo y recordatorios y cobros automáticos. El proyecto no construye la aplicación: la analiza y la diseña.

| **Visión** | Una aplicación web capaz de emitir, gestionar y seguir facturas puntuales y recurrentes, y sus cobros. |
|---|---|
| **Product Goal actual** | Diseñar de forma teórica la aplicación siguiendo buenas prácticas de ingeniería y arquitectura del software: requisitos, casos de uso, diagramas UML, documentación e informes Scrum, más una demo ilustrativa (planteada en el Sprint 5 e implementada con IA en el Sprint 6) y, en la tercera entrega, el diseño de la interfaz gráfica, los patrones de diseño y el manual de usuario. |

## 1.1 Objetivos y métricas de éxito

| **Nº** | **Objetivo** | **Métrica / indicador** | **Meta y fecha** |
|---|---|---|---|
| O1 | Definir los requisitos funcionales y no funcionales | Archivo final de requisitos consensuado; cada requisito trazado a la entrevista; RNF medibles | Sprint 2 (dom. 18/10) · **Cumplido** |
| O2 | Modelar los casos de uso | Diagrama PlantUML sin errores y documento de casos de uso que indica en qué requisitos se basa cada caso | Sprint 2 (dom. 18/10) · **Cumplido** |
| O3 | Modelar la estructura del sistema | Diagrama de clases coherente con los casos de uso y modelo de datos (Entidad-Relación) | Sprint 3 (clases) · **Cumplido** · Sprint 4 (Entidad-Relación) · **Cumplido** |
| O4 | Documentar la arquitectura | Diagrama de componentes y su documentación aprobados por el PO | Sprint 3 · **Cumplido** |
| O5 | Presentar una demo ilustrativa (micro-proyecto) | Demo sencilla de los flujos principales mostrada al cliente | Planteamiento en el Sprint 5 · **Cumplido** · Demo en el Sprint 6 · **Cumplido** (05/12) |
| O6 | Aplicar Scrum y documentarlo | Un informe Scrum (Review y Retro) por sprint | Cada sprint · S1 a S6 cumplidos |
| O7 | Completar el diseño con la interfaz, los patrones y la documentación de usuario | Pantallas de los casos de uso de la entrega 1 (PDF con el caso de uso asociado a cada captura); al menos 4 patrones de diseño integrados en el diagrama de clases; manual de usuario con capturas | Sprint 6 (15/12) · **Cumplido** (11/12) |

## 1.2 Épicas

Siete bloques de trabajo, uno por tipo de entregable. Se descomponen en elementos del backlog durante el refinamiento.

| **ID** | **Épica** | **Descripción** | **Valor para el negocio** | **Prioridad** |
|---|---|---|---|---|
| E1 | Requisitos | Requisitos funcionales y no funcionales trazados a la entrevista | Alto | Must |
| E2 | Casos de uso | Diagrama de casos de uso y especificación textual de cada caso | Alto | Must |
| E3 | Modelado estructural | Diagrama de clases de dominio y modelo de datos | Alto | Must |
| E4 | Arquitectura y documentación | Documento de arquitectura, decisiones (ADR) y documentación del repositorio | Medio | Should |
| E5 | Gestión Scrum | Planificación, informes de sprint, Review y Retrospectiva | Medio | Must |
| E6 | Demo (micro-proyecto) | Prototipo ilustrativo de los flujos principales: planteamiento en el Sprint 5 y demo en el Sprint 6 (extra opcional de la tercera entrega) | Medio | Should |
| E7 | Interfaz, patrones y documentación de usuario | Diseño de la interfaz gráfica por casos de uso, patrones de diseño aplicados al diagrama de clases y manual de usuario (tercera entrega) | Alto | Must |

# 2. Equipo y roles

La Guía Scrum define tres responsabilidades dentro del Scrum Team: un Product Owner, un Scrum Master y los Developers. Con 7 miembros, la composición utilizada es 1 PO, 1 SM y 5 Developers.



## 2.1 Directorio del equipo

| **Nº** | **Nombre** | **Rol Scrum** | **Especialización** | **Dedic.** | **Contacto / canal** |
|---|---|---|---|---|---|
| 1 | *Nestor* | Product Owner (PO) | Visión, backlog y validación con el cliente | 16 % | *git/NestorDZ* |
| 2 | *Yousef* | Scrum Master (SM) | Proceso Scrum, coordinación e informes | 16 % | *git/ItsYous3fBro* |
| 3 | *Irene* | Developer | Arquitectura y estándares de modelado | 16 % | *git/Irenegm06* |
| 4 | *Adrian* | Developer | Modelo de dominio: requisitos funcionales y clases | 16 % | *git/AdriRodriM22* |
| 5 | *Javier* | Developer | Usabilidad: requisitos no funcionales, prototipos y demo | 16 % | *git/JavirMartinez22* |
| 6 | *Miguel* | Developer | Casos de uso y calidad: revisión y trazabilidad | 16 % | *git/MiguelPPA06* |
| 7 | *Gonzalo* | Developer | Casos de uso, repositorio y documentación | 16 % | *git/GMerida33* |

## 2.2 Responsabilidades por rol

### Product Owner

- Maximiza el valor del trabajo y es la única persona que ordena el Product Backlog.
- Representa al cliente (Turbine): valida que cada requisito y caso de uso responda a lo dicho en la entrevista, fusiona con cada subgrupo sus versiones temporales en el archivo final y redacta el informe y la documentación de cada tarea.
- Acepta o rechaza los artefactos terminados y resuelve dudas durante el sprint.

### Scrum Master

- Vela por que Scrum se entienda y se aplique bien; facilita los eventos como líder-servidor.
- Elimina impedimentos, coordina a los subgrupos, redacta los informes Scrum, prepara la Sprint Review y mantiene una copia de seguridad del repositorio.
- No es jefe de proyecto ni asigna tareas: el equipo se autoorganiza.

### Developers (5)

- Elaboran los artefactos de análisis y diseño de cada incremento: requisitos, casos de uso, diagramas UML y documentación.
- Planifican el sprint, deciden cómo hacer el trabajo y se autoorganizan.
- Suben cada versión de su trabajo a GitHub con un commit descriptivo y la avisan en el grupo, cumpliendo la Definición de Terminado.
- Mantienen la coherencia entre artefactos: mismos actores, identificadores y terminología.

## 2.3 Matriz de responsabilidades (RACI)

*R = realiza · A = responsable último (en tareas de equipo, todos los Developers) · C = consultado · I = informado.*

| **Actividad** | **PO** | **SM** | **Irene** | **Adrian** | **Javier** | **Miguel** | **Gonzalo** |
|---|---|---|---|---|---|---|---|
| Definir visión y Product Goal | A/R | C | C | C | C | C | C |
| Ordenar y priorizar el backlog | A/R | I | C | C | C | C | C |
| Refinar elementos y criterios de aceptación | A | C | R | R | R | R | R |
| Estimar | I | I | A/R | A/R | A/R | A/R | A/R |
| Facilitar eventos y eliminar impedimentos | I | A/R | C | C | C | C | C |
| Requisitos funcionales | C | I | R | A/R | C | C | I |
| Requisitos no funcionales | C | I | R | C | A/R | C | I |
| Diagrama de casos de uso | C | R | C | C | C | A/R | R |
| Especificación de casos de uso | C | R | C | R | R | A/R | R |
| Diagrama de clases y modelo de datos | I | I | R | A/R | C | C | I |
| Arquitectura y decisiones (ADR) | I | I | A/R | R | C | C | C |
| Revisión de calidad y trazabilidad | C | I | R | R | R | A/R | R |
| Repositorio y documentación | C | I | R | R | R | R | A/R |
| Demo ilustrativa (planteamiento en S5, demo en S6) | A | I | R | R | A/R | C | R |
| Informes Scrum (Review y Retro) | C | A/R | R | R | R | R | R |
| Aceptar artefactos terminados | A/R | I | C | C | C | C | I |

## 2.4 Responsabilidades rotativas

Rotar tareas de facilitación reparte la carga y evita depender de una sola persona. Asigna un nombre por sprint.

| **Responsabilidad** | **S1** | **S2** | **S3** | **S4** | **S5** | **S6** |
|---|---|---|---|---|---|---|
| Facilitador/a de la retrospectiva | Yousef | Yousef | Yousef | Yousef | Yousef | Yousef |
| Encargado/a del acta (Review y Retro) | Yousef | Yousef | Yousef | Yousef | Yousef | Yousef |
| Guardián/a del tablero | Yousef | Yousef | Yousef | Yousef | Yousef | Yousef |
| Responsable de la exposición | Decidido por el profesor | Decidido por el profesor | Yousef | Adrian | Javier | *[Nombre]* |

# 3. Reparto de trabajo por miembro


Responsabilidades comunes a todos los Developers: participar en el refinamiento y las estimaciones; revisar los artefactos de otros miembros (pull request); cumplir la Definición de Terminado; asistir a todos los eventos; señalar impedimentos en el Daily; usar las plantillas y la nomenclatura comunes.

## 3.1 Miembro 1 · Product Owner (PO) · Nestor

| **Nombre** | Nestor Rodriguez |
|---|---|
| **Especialización** | Visión, backlog y validación con el cliente |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Define y comunica el Product Goal y la visión del producto.<br>Crea, ordena y mantiene el Product Backlog (única persona que fija prioridades).<br>Se reúne con cada subgrupo para fusionar las versiones temporales en el archivo final de la tarea.<br>Redacta el informe y la documentación de cada tarea a partir de su archivo final.<br>Valida cada requisito y caso de uso frente a la entrevista con el cliente. |
| **Trabajo típico en cada sprint** | Antes del sprint: refina y prioriza los elementos del backlog.<br>Sprint Planning: propone el objetivo del sprint y resuelve dudas.<br>Durante el sprint: responde dudas en menos de 24 h y valida artefactos según se completan.<br>Sprint Review: presenta el objetivo, recoge feedback y actualiza el backlog. |
| **Artefactos y entregables que posee** | Product Backlog priorizado, Product Goal, informes y documentación de cada tarea, preguntas abiertas al cliente. |
| **Suplente / backup** | Yousef (solo decisiones menores; los cambios de prioridad esperan al PO) |
| **Formación o apoyo necesario** | Repaso de la entrevista y de técnicas de priorización (MoSCoW). |

## 3.2 Miembro 2 · Scrum Master (SM) · Yousef

| **Nombre** | Yousef AL Haidar |
|---|---|
| **Especialización** | Proceso Scrum, coordinación e informes |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Facilita los eventos Scrum y vela por que respeten su duración máxima (timebox).<br>Detecta y elimina impedimentos; resuelve dudas y peticiones de ayuda (por privado o etiquetado en el grupo).<br>Recoge por privado las sugerencias de cada miembro para la Sprint Review.<br>Redacta los informes Scrum y plantea la presentación de cada entrega.<br>Mantiene una copia de seguridad local del repositorio. |
| **Trabajo típico en cada sprint** | Convoca y facilita Planning, Daily, Review y Retrospectiva.<br>Actualiza el registro de impedimentos y el burndown.<br>Comprueba que se cumplen la Definición de Terminado y los acuerdos de equipo.<br>Hace seguimiento de las acciones de mejora acordadas en la retrospectiva. |
| **Artefactos y entregables que posee** | Calendario de eventos, registro de impedimentos, burndown y velocidad, informes Scrum. |
| **Suplente / backup** | Miguel (facilitación de eventos) |
| **Formación o apoyo necesario** | Guía Scrum 2020; PlantUML. |

## 3.3 Miembro 3 · Developer · Irene · Arquitectura y estándares

| **Nombre** | Irene |
|---|---|
| **Especialización** | Arquitectura, estándares de modelado y coherencia técnica |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Propone y documenta las decisiones de arquitectura con el equipo (sin jerarquía sobre el resto).<br>Define los estándares de modelado: notación UML, plantillas de requisitos y casos de uso, nomenclatura e identificadores.<br>Revisa que los artefactos sean coherentes entre sí (actores, clases, requisitos).<br>Colabora en la redacción de los requisitos funcionales y no funcionales. |
| **Trabajo típico en cada sprint** | Inicio del sprint: prepara las plantillas y los criterios de modelado de los artefactos del sprint.<br>Mantiene el registro de decisiones de arquitectura (ADR).<br>Revisa los diagramas más complejos antes de su aprobación. |
| **Artefactos y entregables que posee** | Documento de arquitectura, ADR, guía de estilo de modelado y plantillas. |
| **Suplente / backup** | Adrian |
| **Formación o apoyo necesario** | UML 2.5 (clases y componentes); arquitectura por capas. |

## 3.4 Miembro 4 · Developer · Adrian · Modelo de dominio

| **Nombre** | Adrian |
|---|---|
| **Especialización** | Modelo de dominio: requisitos funcionales y diagrama de clases |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Redacta los requisitos funcionales a partir de la entrevista.<br>Diseña el modelo de dominio: entidades, atributos, relaciones y multiplicidades.<br>Mantiene el diagrama de clases y el modelo de datos coherentes con los casos de uso.<br>Documenta las reglas de negocio (plazos de pago, estados de factura, recurrencia). |
| **Trabajo típico en cada sprint** | Identifica en la entrevista los requisitos y reglas del área del sprint.<br>Actualiza el diagrama de clases cuando cambian requisitos o casos de uso.<br>Revisa con Miguel la trazabilidad entre requisitos y casos de uso. |
| **Artefactos y entregables que posee** | Catálogo de requisitos funcionales, reglas de negocio, diagrama de clases y modelo de datos. |
| **Suplente / backup** | Irene |
| **Formación o apoyo necesario** | Diagramas de clases UML; modelado de datos relacional. |

## 3.5 Miembro 5 · Developer · Javier · Usabilidad y requisitos no funcionales

| **Nombre** | Javier |
|---|---|
| **Especialización** | Usabilidad: requisitos no funcionales, prototipos y demo |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Redacta los requisitos no funcionales, siempre medibles (usabilidad, seguridad, rendimiento, portabilidad).<br>Diseña los prototipos (wireframes) de las pantallas principales.<br>Lidera el planteamiento (Sprint 5) y la construcción (Sprint 6) de la demo ilustrativa.<br>Cuida que el diseño respete la estética de Turbine y funcione en móvil, tablet y PC. |
| **Trabajo típico en cada sprint** | Antes del sprint: bocetos de las pantallas de los casos de uso candidatos.<br>Define el criterio de verificación de cada requisito no funcional.<br>Prepara el material visual para la Sprint Review. |
| **Artefactos y entregables que posee** | Catálogo de requisitos no funcionales, prototipos y demo ilustrativa. |
| **Suplente / backup** | Gonzalo |
| **Formación o apoyo necesario** | Herramienta de prototipado (Figma o similar); calidad del software según ISO/IEC 25010. |

## 3.6 Miembro 6 · Developer · Miguel · Casos de uso y calidad

| **Nombre** | Miguel |
|---|---|
| **Especialización** | Casos de uso y calidad: revisión y trazabilidad |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Elabora el diagrama de casos de uso y sus especificaciones junto a Gonzalo y Yousef.<br>Mantiene la matriz de trazabilidad entre requisitos y casos de uso.<br>Revisa los artefactos antes de su aprobación y registra las observaciones.<br>Verifica que cada elemento cumple la Definición de Terminado. |
| **Trabajo típico en cada sprint** | Inicio del sprint: define los criterios de revisión de los artefactos comprometidos.<br>Revisa cada artefacto según se completa, no al final del sprint.<br>Elabora un breve informe de calidad del sprint (observaciones abiertas y resueltas). |
| **Artefactos y entregables que posee** | Diagrama y especificaciones de casos de uso, matriz de trazabilidad, registro de observaciones. |
| **Suplente / backup** | Gonzalo |
| **Formación o apoyo necesario** | Especificación de casos de uso (flujo principal y alternativos); PlantUML. |

## 3.7 Miembro 7 · Developer · Gonzalo · Repositorio y documentación

| **Nombre** | Gonzalo |
|---|---|
| **Especialización** | Casos de uso, repositorio y documentación |
| **Dedicación al proyecto** | 16 % del tiempo semanal |
| **Responsabilidades permanentes** | Colabora en el diagrama y las especificaciones de casos de uso.<br>Administra el repositorio GitHub: ramas, pull requests y estructura de la carpeta docs/.<br>Mantiene los diagramas PlantUML compilando sin errores y sus imágenes exportadas.<br>Coordina la maquetación final de la documentación entregable. |
| **Trabajo típico en cada sprint** | Integra en main los artefactos aprobados y exporta los diagramas.<br>Mantiene el README y el índice de la documentación.<br>Prepara la versión de los documentos que se entrega al cierre del sprint. |
| **Artefactos y entregables que posee** | Repositorio, README, carpeta docs/, diagramas exportados y documento final. |
| **Suplente / backup** | Yousef |
| **Formación o apoyo necesario** | Git y GitHub (ramas y pull requests); PlantUML. |

# 4. Acuerdos de equipo (Working Agreement)


| **Área** | **Acuerdo del equipo** |
|---|---|
| **Propósito del equipo** | Un diseño teórico de la aplicación con una demo final; la prioridad son el diseño, la documentación, la arquitectura y la organización del equipo, siempre respetando las buenas prácticas de la Ingeniería y la Arquitectura del Software. |
| **Horarios y disponibilidad** | Reunión de todo el equipo: fines de semana de 10:00 a 12:00. Reuniones parciales: 10:00–12:00 o 16:00–19:00. |
| **Herramientas** | Repositorio: GitHub web con copia local · Chat principal: WhatsApp · Llamadas y dudas largas: Discord (creado por Javier) · Diagramas: PlantUML |
| **Comunicación** | Canal principal: grupo de WhatsApp. Cada subida a GitHub se avisa allí.<br>Discord para llamadas y dudas largas; no sustituye al grupo de WhatsApp.<br>Dudas, ayuda o problemas: privado al Scrum Master o etiquetarle en el grupo. |
| **Reuniones** | Check-in de máx. 5 minutos a mitad de sprint: avances, obstáculos, malentendidos y quién necesita ayuda.<br>Las reuniones (check-in, preparación de la exposición) se convocan con fecha y hora.<br>Los temas largos se tratan después, por Discord. |
| **Toma de decisiones** | Decisiones de prioridad: las toma el Scrum Master junto al subgrupo afectado.<br>Decisiones sobre cómo modelar: las toman los Developers por consenso; si no hay acuerdo, votación y se acepta la decisión con ≥3 votos.<br>Las decisiones relevantes se anotan en el registro de decisiones (12.3). |
| **Repositorio y control de versiones** | Solo se suben archivos .md con el formato Tarea_Nombre_vN.md (p. ej., CasosdeUso_Miguel_v1.md).<br>Las versiones temporales van en su carpeta; los archivos finales, en la de la tarea.<br>Cada subida lleva un commit descriptivo y se avisa en WhatsApp por si alguien va a hacer push.<br>Quien trabaje en local hace siempre git pull antes de empezar y vigila las subidas de los demás. |
| **Límites de trabajo en curso (WIP)** | Máx. 2 tareas en "En curso" por persona; terminar antes de empezar. |
| **Ayuda y colaboración** | Si llevas más de 1 h bloqueado/a, pides ayuda; los artefactos complejos se trabajan en parejas. |
| **Gestión de conflictos** | 1) Hablarlo directamente entre las personas implicadas; 2) llevarlo al Scrum Master; 3) tratarlo en la retrospectiva.<br>Se critica el trabajo, nunca a la persona. |
| **Cultura y reconocimiento** | Celebramos los objetivos de sprint cumplidos; reconocemos la ayuda entre compañeros. |
| **Incumplimiento de acuerdos** | Se recuerda en el check-in o la Retro; sin culpables, con acciones de mejora. |

## 4.1 Flujo de trabajo de los artefactos

Desde el Sprint 2 cada tarea (requisitos, casos de uso…) sigue estos pasos:

- **Versión temporal:** cada miembro trabaja en su propia versión de su parte, en un archivo Tarea_Nombre_vN.md (p. ej., Requisitos_Irene_v1.md).
- **Iteración:** cada mejora se sube como una versión nueva (v2, v3…) con un commit descriptivo y se avisa en WhatsApp.
- **Fusión:** los responsables de la tarea se reúnen con el PO (Nestor) y crean un único archivo final con lo que consideran apto de cada versión temporal.
- **Entrega:** el subgrupo sube el archivo final de la tarea; Nestor redacta el informe y la documentación correspondientes.
- **Seguimiento:** en el check-in de mitad de sprint se revisa cómo va cada tarea y quién necesita ayuda.

**Firmado / aceptado por el equipo el** 14/10/2026:

| Yousef | Nestor | Irene | Miguel |
|---|---|---|---|
| Adrian | Javier | Gonzalo |   |

# 5. Definiciones: Ready, Done, historias y estimación

## 5.1 Definición de Terminado (Definition of Done)

Es el compromiso de calidad del incremento y forma parte de la Guía Scrum: un artefacto solo cuenta como terminado si cumple todos los puntos. Si no, vuelve al Product Backlog.

| **✓** | **Criterio de terminado** |
|---|---|
| ☐ | El artefacto cumple los criterios de aceptación de su elemento del backlog. |
| ☐ | Usa la plantilla y la nomenclatura comunes (identificadores, actores, clases). |
| ☐ | Cada requisito y caso de uso indica su fuente en la entrevista o en las notas. |
| ☐ | Los diagramas compilan en PlantUML sin errores y su imagen está exportada. |
| ☐ | Es coherente con el resto de artefactos (requisitos ↔ casos de uso ↔ clases). |
| ☐ | Consensuado por el subgrupo y el PO a partir de las versiones temporales. |
| ☐ | Sin observaciones de revisión abiertas. |
| ☐ | Archivo final subido a GitHub con el nombre acordado y anunciado en el grupo. |
| ☐ | Aceptado por el Product Owner. |
| ☐ | Las especificaciones de casos de uso siguen la plantilla del cheatsheet (Cockburn) y no mencionan elementos de interfaz. |

## 5.2 Definición de Preparado (Definition of Ready)

Ojo: la Definition of Ready no forma parte de la Guía Scrum oficial; es una práctica opcional muy extendida. Sirve para que las historias lleguen al Sprint Planning listas para trabajarse, pero no debe convertirse en una barrera burocrática.

| **✓** | **Criterio de preparado** |
|---|---|
| ☐ | Está redactado como elemento del backlog con un entregable claro. |
| ☐ | Tiene criterios de aceptación verificables. |
| ☐ | Es lo bastante pequeño para completarse en un sprint (idealmente ≤ 8 puntos). |
| ☐ | Ha sido estimado por los Developers. |
| ☐ | Sus dependencias están identificadas (p. ej., las clases dependen de los casos de uso). |
| ☐ | Se ha localizado la información de partida en la entrevista o las notas. |
| ☐ | El PO ha confirmado su prioridad. |

## 5.3 Formato de historia de usuario

| **Formato** | Como *[tipo de usuario]*, quiero *[acción o funcionalidad]* para *[beneficio o motivo]*. |
|---|---|
| **Criterios de aceptación** | Dado *[contexto inicial]*, cuando *[acción]*, entonces *[resultado esperado]*. |
| **Ejemplo** | Como usuario de administración, quiero crear una factura puntual en pocos clics para no hacerla a mano. Dado un cliente dado de alta, cuando completo los conceptos y confirmo, entonces se genera la factura con número correlativo y se envía por email al cliente. |
| **Calidad INVEST** | Independiente · Negociable · Valiosa · Estimable · Pequeña (Small) · Verificable (Testable). |

## 5.4 Estimación

Se estima en puntos de historia (esfuerzo relativo, no horas), usando planning poker con la escala de Fibonacci. Los Developers son quienes estiman; el PO responde dudas.

| **Puntos** | **Significado** | **Ejemplo de referencia** |
|---|---|---|
| 1 | Trivial: cambio pequeño y bien conocido. | Corregir una errata o un identificador |
| 2 | Pequeño y claro. | Añadir un requisito a un catálogo existente |
| 3 | Sencillo, con algo de trabajo en una capa. | Especificar un caso de uso sencillo |
| 5 | Mediano; afecta a varias capas. | Diagrama de casos de uso de un área |
| 8 | Grande, con incertidumbre; valorar dividirla. | Diagrama de clases de dominio completo |
| 13+ | Demasiado grande: dividir antes de comprometer. | Todo el catálogo de requisitos de una vez |

# 6. Product Backlog


| **ID** | **Épica** | **Historia de usuario** | **Prioridad** | **Pts** | **Sprint** | **Estado** |
|---|---|---|---|---|---|---|
| H-001 | E1 | Requisitos funcionales: versiones temporales (S1) y archivo final trazado a la entrevista | Must | 5 | S1–S2 | Hecho |
| H-002 | E1 | Requisitos no funcionales medibles: versiones temporales (S1) y archivo final | Must | 3 | S1–S2 | Hecho |
| H-003 | E2 | Casos de uso: versiones temporales V1 | Must | 3 | S1 | Hecho |
| H-004 | E5 | Exposición del primer parcial (20/10): requisitos, casos de uso, documento de casos de uso, documentación e informe Scrum | Must | 5 | S2 | Hecho (presentación lista; se expone el 20/10) |
| H-005 | E2 | Documento de casos de uso: especificación de cada caso y requisitos en los que se basa | Must | 5 | S2 | Hecho |
| H-006 | E2 | Diagrama de casos de uso final (archivo único consensuado) | Must | 3 | S2 | Hecho (6 diagramas por área) |
| H-007 | E3 | Diagrama de clases de dominio | Must | 8 | S3 | Hecho (5 vistas + anexo completo) |
| H-008 | E4 | Diagrama de componentes y documento de arquitectura | Should | 5 | S3 | Hecho |
| H-009 | E3 | Diagramas de secuencia de los casos críticos | Should | 5 | S4 | Hecho |
| H-010 | E1 | Matriz de trazabilidad requisitos ↔ casos de uso ↔ clases | Should | 3 | S2–S3 | Hecho (requisitos ↔ casos de uso en S2; casos de uso ↔ clases en S3) |
| H-011 | E4 | Documento final consolidado | Could | 5 | — | Pendiente (la tercera entrega no lo pide: solo si queda capacidad; D-17) |
| H-012 | E6 | Planteamiento de la demo ilustrativa con IA: qué flujos principales enseñar al cliente (crear y emitir factura, envío y cobro) y cómo construirla | Should | 2 | S5 | Hecho |
| H-013 | E5 | Informe Scrum de cada sprint (Review y Retro) | Must | 2 | Todos | Recurrente (S1 a S6 hechos) |
| H-014 | E1 | Confirmar con el cliente las cuestiones abiertas P1–P12 del documento de casos de uso | Could | 2 | — | Pendiente (sin canal directo con el cliente; las decisiones provisionales siguen vigentes) |
| H-015 | E3 | Diagrama Entidad-Relación (modelo de datos) a partir del diagrama de clases | Must | 5 | S4 | Hecho |
| H-016 | E2 | Correcciones del primer parcial: pago parcial (CU-29 y CU-30), retención, aprobación y emisión (CU-17 a CU-19) y umbrales de NFR13 | Must | 3 | S4 | Hecho |
| H-017 | E5 | Crear la presentación para la exposición del 24/11: clases, componentes, Entidad-Relación, secuencia, informe Scrum | Must | 3 | S5 | Hecho |
| H-018 | E5 | Creación de una guía sobre la información necesaria para exponer el trabajo de cada miembro del equipo | Must | 3 | S5 | Hecho |
| H-019 | E6 | Demo ilustrativa sencilla de los flujos principales, hecha con IA, para ir enseñando avances al cliente | Should | 3 | S6 | Hecho (05/12) |
| H-020 | E7 | Diseño de la interfaz gráfica: pantallas e interacciones principales que permitan realizar los casos de uso de la entrega 1, entregadas en PDF con el caso de uso asociado a cada captura | Must | 8 | S6 | Hecho (11/12) |
| H-021 | E7 | Patrones de diseño: documento que identifica y justifica al menos 4 patrones y nuevo diagrama de clases con los patrones incorporados | Must | 8 | S6 | Hecho (11/12) |
| H-022 | E7 | Manual de usuario con las instrucciones de las operaciones principales y capturas de la interfaz | Must | 3 | S6 | Hecho (11/12) |
| H-023 | E5 | Análisis de la guía de la tercera entrega y del material de clase (patrones de comportamiento, refactorización, verificación y validación) y reparto del trabajo | Must | 1 | S6 | Hecho (08/12) |
*Estados sugeridos: Pendiente · Ready · En sprint · En curso · Hecho · Recurrente · Descartada.*

# 7. Hoja de ruta y entregables


| **Sprint** | **Fechas** | **Objetivo** | **Hito / entregable** | **Entrega** |
|---|---|---|---|---|
| S0 | 30/09 | Organización inicial: roles, acuerdos y backlog. | Equipo organizado; repositorio creado; backlog inicial. | — |
| S1 | 01/10 – 09/10 | Primeras versiones (V1) de requisitos funcionales y no funcionales y de casos de uso. | Versiones V1 subidas a GitHub. | — |
| S2 | 10/10 – 19/10 | Cerrar requisitos y casos de uso a partir de las versiones temporales y preparar la exposición. | Archivos finales (dom. 18/10); documento de casos de uso; informe Scrum; presentación. | Primer parcial (20/10) |
| S3 | 21/10 – 05/11 | Modelo de dominio y arquitectura. | Diagrama de clases; diagrama de componentes y su documentación. | — |
| S4 | 06/11 – 21/11 | Modelo de datos, diagramas dinámicos y correcciones del primer parcial. | Diagrama Entidad-Relación; diagramas de secuencia; casos de uso y requisitos corregidos. | — |
| S5 | 22/11 – 24/11 | Microsprint: planteamiento de la demo y exposición. | Planteamiento de la demo; guía para exponer; presentación. | Segundo parcial (24/11) |
| S6 | 25/11 – 15/12 | Tercera entrega: interfaz gráfica, patrones de diseño, manual de usuario y demo con IA; retrospectiva del proyecto. | Diseño de la interfaz (PDF por casos de uso); documento de patrones y nuevo diagrama de clases; manual de usuario; demo con IA; informe Scrum final. | Tercera exposición y entrega final |

## Calendario de referencia

Anota festivos, exámenes, entregas de otras asignaturas y vacaciones que afecten a la capacidad. Después, refléjalos en la sección 9.

| **Fecha o periodo** | **Evento** | **Impacto en el equipo** |
|---|---|---|
| Sáb. 17/10 · 16:00 | Check-in del equipo (máx. 5 min) | Ver avances, obstáculos y quién necesita ayuda |
| Dom. 18/10 · 10:00 | Fecha límite de los archivos finales de requisitos y casos de uso | Todo terminado antes de preparar la exposición |
| Dom. 18/10 · 11:00 | Reunión de preparación de la exposición | Cierre del Sprint 2: ensayo, Review y Retro |
| Lun. 19/10 · 15:00 | Último check de la exposición, repaso y asignación de roles de exposición. | Todo a punto para la presentación. |
| Mar. 20/10 · 08:45 | Primer parcial: exposición | Entrega fija |
| 26/10 – 30/10 | Exámenes de otras asignaturas | Menos disponibilidad; el S3 se alarga 2 días |
| Mar. 27/10 · 16:00 | Check-in del S3 con versión intermedia obligatoria | Ver avances de clases y componentes |
| Mié. 04/11 · 10:00 | Fecha límite de los archivos finales de clases y componentes | Todo terminado antes de la Review |
| Jue. 05/11 · 16:00 | Review y Retro del S3 | Cierre del Sprint 3 |
| Sáb. 14/11 · 10:00 | Check-in del S4 con versión intermedia obligatoria | Ver avances de Entidad-Relación y secuencia |
| Jue. 19/11 · 10:00 | Fecha límite de los archivos finales de Entidad-Relación y secuencia | Todo terminado antes de la Review |
| Sáb. 21/11 · 10:00 | Review y Retro del S4 | Cierre del Sprint 4 |
| Dom. 22/11 · 10:00 | Reunión de preparación de la exposición y planteamiento de la demo | Inicio del S5 |
| Lun. 23/11 · 15:00 | Último check de la exposición, repaso y asignación de roles de exposición | Todo a punto para la presentación |
| Mar. 24/11 | Segundo parcial: exposición | Entrega fija |
| Mié. 25/11 | Sprint Planning del S6 | Reparto por subgrupos: interfaz y patrones (D-17) |
| Sáb. 05/12 | Demo con IA terminada y probada (H-019) | Extra de la tercera entrega listo |
| Mar. 08/12 | Guía de la tercera entrega analizada (H-023) | Confirma el reparto que ya teníamos desde la Planning |
| Mié. 09/12 · 16:00 | Check-in del S6 con versión intermedia obligatoria | Ver avances de la interfaz y de los patrones; capturas para el manual |
| Vie. 11/12 | Archivos finales de la tercera entrega (interfaz, patrones y manual) | Todo terminado antes de preparar la exposición |
| Sáb. 12/12 | Preparación de la presentación, Review y Retro del S6 | Cierre del Sprint 6 |
| Lun. 14/12 · 15:00 | Último repaso y evaluación interna (método de las bolas) | Todo a punto para la entrega |
| Mar. 15/12 | Tercera entrega · Review y Retro final del proyecto | Entrega fija |


# 8. Eventos Scrum y calendario

Scrum define cinco eventos, con el Sprint como contenedor de todos ellos. Las duraciones de la tabla son los máximos de la Guía Scrum, proporcionales a un sprint de 2 semanas (la guía indica 8 h de Planning, 4 h de Review y 3 h de Retro para un sprint de un mes).

| **Evento** | **Cuándo y duración máx.** | **Participantes** | **Propósito** | **Resultado** |
|---|---|---|---|---|
| **Sprint** | 10 días (S1–S2) · 16 días (S3–S4) · 3 días (S5) · 3 semanas (S6) | Todo el equipo | Contenedor de todos los eventos; produce un incremento. | Incremento de artefactos revisados |
| **Sprint Planning** | Primer día · 4 h | PO, SM, Developers | Acordar por qué es valioso el sprint, qué se hará y cómo. | Objetivo del sprint + Sprint Backlog |
| **Check-in (Daily adaptado)** | A mitad de sprint · máx. 5 min | Todo el equipo | Ver avances, obstáculos y malentendidos, y quién necesita ayuda. El resto del seguimiento es asíncrono por WhatsApp. | Plan del día; impedimentos visibles |
| **Refinamiento del backlog** | Continuo · ≤ 10 % de la capacidad (p. ej., 2 h/semana) | PO y Developers | Detallar, dividir y estimar los elementos de sprints futuros. | Elementos "Ready" |
| **Sprint Review** | Último día · 2 h | Equipo y stakeholders | Presentar los artefactos terminados y recoger feedback; ajustar el backlog. | Backlog actualizado |
| **Sprint Retrospective** | Tras la Review · 1,5 h | Todo el equipo | Inspeccionar cómo se ha trabajado y acordar mejoras. | Acciones de mejora |

## 8.1 Agenda de Sprint Planning

Estructura recomendada (basada en la guía de TeamRetro): capacidad → objetivo → alcance → plan → confirmación. Total aproximado de 3 h 20 min, dentro del máximo de 4 h.

| **Paso** | **Actividad** | **Tiempo** | **Contenido** |
|---|---|---|---|
| 1 | Contextualizar | 10 min | El PO resume el resultado del sprint anterior, cambios de prioridad y dirección propuesta. |
| 2 | Confirmar capacidad | 10 min | Ausencias, festivos, reuniones fijas y margen para imprevistos (sección 9). |
| 3 | Acordar el objetivo | 20 min | Redactar en una frase el Sprint Goal antes de elegir trabajo. |
| 4 | Seleccionar trabajo | 60 min | Revisar historias frente al objetivo, su estado Ready y su tamaño; parar al llegar a la capacidad. |
| 5 | Planificar el trabajo | 90 min | Dividir historias en tareas, detectar dependencias y riesgos, validar estimaciones. |
| 6 | Confirmar y comprometer | 10 min | Repetir objetivo y alcance; comprobar la confianza del equipo. |

# 9. Capacidad del equipo

El equipo mide la capacidad en **puntos de historia**, no en horas: cada miembro dedica en torno al 16 % de su tiempo semanal y no se registran horas individuales. La velocidad real de cada sprint (sección 11.3) es la referencia para comprometer el siguiente, con un margen del 20 % para imprevistos (exámenes, entregas de otras asignaturas).

| **Sprint** | **Días** | **Disponibilidad del equipo** | **Ausencias / incidencias** | **Compromiso** | **Velocidad de referencia** |
|---|---|---|---|---|---|
| S1 | 9 (01/10 – 09/10) | 7 personas · 16 % · reunión total en fin de semana (10:00–12:00) | Sin ausencias registradas; tiempo perdido al plantear el proyecto como práctico | 26 pts | — (primer sprint) |
| S2 | 10 (10/10 – 19/10) | 7 personas · 16 % · check-in, reunión de preparación y último repaso | Sin ausencias registradas; carga concentrada en el fin de semana del 17–18/10 | 23 pts | 12 pts (S1) |
| S3 | 16 (21/10 – 05/11) | 7 personas · 16 % | Exámenes de otras asignaturas: nos han retrasado un poco y el sprint se alarga 2 días | 22 pts | 17,5 pts (media S1–S2) |
| S4 | 16 (06/11 – 21/11) | 7 personas · 16 % | Sin ausencias registradas; se alarga 2 días por el retraso arrastrado de los exámenes | 18 pts | 19 pts (media S1–S3) |
| S5 | 3 (22/11 – 24/11) | 7 personas · 16 % | Microsprint hasta la exposición del 24/11 | 9 pts | 18,8 pts (media S1–S4) |
| S6 | 21 (25/11 – 15/12) | 7 personas · 16 % | Sprint de 3 semanas (≈ 1,3 veces un sprint de 16 días); el reparto se conoce desde la Planning y la guía de la entrega lo confirma | 25 pts | 20 pts en 16 días → ≈ 25 pts en 21 días |

# 10. Fichas de sprint (Sprint 1 a 6)

**Sprint 0 (preparación):** reunir al equipo, acordar el Working Agreement, redactar la visión y las épicas, crear el backlog inicial, crear el repositorio GitHub y las plantillas.

## Sprint 1

| **Fechas** | 01/10/2026 – 09/10/2026 |
|---|---|
| **Objetivo del sprint (Sprint Goal)** | Organizar el equipo, crear el repositorio y elaborar las primeras versiones (V1) de los requisitos funcionales y no funcionales y de los casos de uso. Nos damos cuenta de que hemos planteado mal el proyecto (es solo diseño). |
| **Capacidad y compromiso** | Puntos comprometidos: 26 |
| **Dependencias y riesgos** | Creación del repositorio; estructura de la app; reunión intra-sprint. |

### Sprint Backlog

| **ID** | **Historia / tarea** | **Responsable** | **Pts** | **Horas** | **Estado** |
|---|---|---|---|---|---|
| 1 | Comentar la reunión y compartir información.<br>Repartir roles | TODOS |   | 2 | **COMPLETADO** |
| 2 | Crear el repositorio, dividir la tarea y plantear ligeramente los casos de uso.<br>Repasar básicos de git | Repositorio -> Yousef<br>Plantear casos de uso -> Todos<br>División de tarea -> Todos |   | 72 | **COMPLETADO** |
| 3 | Comparar y fijar requisitos funcionales y no funcionales.<br>Casos de uso -> imagen mental y comienzo de la creación.<br>Comienzo de la documentación.<br>Informes generales en cada subgrupo. | Documentación -> Nestor<br>Requisitos F y NF -> Irene, Adrian y Javier<br>Casos de uso -> Miguel, Gonzalo y Yousef |   | 72 | **COMPLETADO (V1)** |

### Carga por miembro

| **Miembro (rol)** | **Historias / tareas** | **Observaciones** |
|---|---|---|
| Nestor · PO | Redacción de la documentación de los requisitos | COMPLETADO PARCIALMENTE |
| Yousef · SM | Creación del repositorio y documentación Scrum | COMPLETADO PARCIALMENTE |
| Irene · Developer | Elaboración del documento de requisitos | COMPLETADO PARCIALMENTE |
| Adrian · Developer | Elaboración del documento de requisitos | COMPLETADO PARCIALMENTE |
| Javier · Developer | Elaboración del documento de requisitos | COMPLETADO PARCIALMENTE |
| Miguel · Developer | Elaboración del diagrama de casos de uso | COMPLETADO PARCIALMENTE |
| Gonzalo · Developer | Elaboración del diagrama de casos de uso | COMPLETADO PARCIALMENTE |

### Resultado (se rellena en la Review)

| **Objetivo cumplido** | Parcial |
|---|---|
| **Puntos completados** | 12 de 26 |
| **Notas** | Las versiones finales de requisitos y casos de uso pasan al Sprint 2. Las sugerencias de cada miembro se recogen por privado para la Sprint Review. Además, nos hemos dado cuenta de que habíamos planteado el proyecto de manera práctica cuando es meramente teórico: se reorienta el backlog (v1.1 del plan, 07/10). |

## Sprint 2

| **Fechas** | 10/10/2026 – 19/10/2026 |
|---|---|
| **Objetivo del sprint (Sprint Goal)** | Cerrar los requisitos funcionales y no funcionales y los casos de uso a partir de las versiones temporales, y preparar la exposición del primer parcial (20/10). |
| **Capacidad y compromiso** | Puntos comprometidos: 23 · Velocidad de referencia: 12 (S1) |
| **Dependencias y riesgos** | Archivos finales listos el dom. 18/10 (10:00); reunión de preparación el 18/10 (11:00) y último repaso el lun. 19/10. Riesgo: conflictos al subir a GitHub a la vez (avisar en WhatsApp antes de cada push). |

### Sprint Backlog

| **ID** | **Historia / tarea** | **Responsable** | **Pts** | **Horas** | **Estado** |
|---|---|---|---|---|---|
| 1 | H-001 / H-002 · Requisitos F y NF: versiones temporales (Requisitos_Nombre_vN.md) y archivo final consensuado con el PO | Irene, Adrian, Javier | 8 |   | Hecho |
| 2 | H-005 / H-006 · Casos de uso: versiones temporales, diagrama final y documento de casos de uso con los requisitos en que se basa cada caso | Miguel, Gonzalo, Yousef | 8 |   | Hecho |
| 3 | Informe y documentación de cada tarea a partir de los archivos finales | Nestor | 3 |   | Hecho |
| 4 | H-013 · Informe Scrum del Sprint 1 y Sprint Review (sugerencias por privado) | Yousef | 2 |   | Hecho |
| 5 | H-004 · Presentación del primer parcial | Yousef (planteamiento) · Todos | 5 |   | Hecho |
| 6 | Check-in (sáb. 17/10), reunión de preparación (dom. 18/10) y último repaso (lun. 19/10) | Todos | — |   | Hecho |

### Carga por miembro

| **Miembro (rol)** | **Historias / tareas** | **Observaciones** |
|---|---|---|
| Nestor · PO | Redacción de la documentación de los requisitos y la presentación | COMPLETADO |
| Yousef · SM | Elaboración del diagrama de casos de uso y su documento | COMPLETADO |
| Irene · Developer | Elaboración del documento de requisitos | COMPLETADO |
| Adrian · Developer | Elaboración del documento de requisitos | COMPLETADO |
| Javier · Developer | Elaboración del documento de requisitos | COMPLETADO |
| Miguel · Developer | Elaboración del diagrama de casos de uso y su documento | COMPLETADO |
| Gonzalo · Developer | Elaboración del diagrama de casos de uso y su documento | COMPLETADO |

### Resultado (se rellena en la Review)

| **Objetivo cumplido** | Sí |
|---|---|
| **Puntos completados** | 23 de 23 |
| **Notas** | Se ha completado todo y el equipo está contento con la nueva filosofía de trabajo (versiones temporales y fusión con el PO). Resultado: documento de requisitos v3 (68 requisitos), 42 casos de uso en 6 diagramas UML con su especificación y trazabilidad, y la presentación del primer parcial. |

## Sprint 3

| **Fechas** | 21/10/2026 – 05/11/2026 (2 días más por los exámenes) |
|---|---|
| **Objetivo del sprint (Sprint Goal)** | Diagrama de clases y diagrama de componentes, con su documentación. |
| **Capacidad y compromiso** | Puntos comprometidos: 22  |
| **Dependencias y riesgos** | Comprensión de cómo representar los diagramas; exámenes de otras asignaturas (I-06); archivos finales el 04/11/2026; Review y Retro el 05/11/2026. |

### Sprint Backlog

| **ID** | **Historia / tarea** | **Responsable** | **Pts** | **Horas** | **Estado** |
|---|---|---|---|---|---|
| 1 | H-007 · Revisar el diagrama de clases actual frente a los 42 casos de uso y los requisitos: clases, atributos y operaciones que faltan o sobran | Yousef, Miguel, Gonzalo | 2 |   | Hecho (26/10) |
| 2 | H-007 · Diagrama UML de clases final, dividido por paquetes: clases, atributos, operaciones, etc. Versiones temporales y archivo final con el PO | Yousef, Miguel, Gonzalo | 8 |   | Hecho (03/11) |
| 3 | H-010 · Diccionario de clases y trazabilidad casos de uso ↔ clases | Yousef, Miguel, Gonzalo | 2 |   | Hecho (04/11) |
| 4 | H-008 · Diagrama de componentes: componentes por capas, interfaces ofrecidas y requeridas y sistemas externos. Versiones temporales (DiagramaComponentes_Nombre_vN) y archivo final con el PO | Irene, Adrian, Javier, Nestor | 5 |   | Hecho (01/11) |
| 5 | Revisión cruzada clases ↔ componentes ↔ casos de uso antes de la fusión final | Nestor, Irene, Yousef | 1 |   | Hecho (04/11) |
| 6 | Informe y documentación de ambos diagramas a partir de los archivos finales | Nestor | 2 |   | Hecho (05/11) |
| 7 | H-013 · Informe Scrum del Sprint 3 (Review, Retro y burndown cada 2–3 días) | Yousef | 2 |   | Hecho (05/11) |
| 8 | Check-in con versión intermedia obligatoria (mitad de sprint) y reunión de fusión y cierre | Todos | — |   | Hecho (27/10 y 05/11) |

### Carga por miembro

| **Miembro (rol)** | **Historias / tareas** | **Observaciones** |
|---|---|---|
| Nestor · PO | Desarrollo del diagrama de componentes; validar y fusionar las versiones finales; documentación de ambos diagramas | COMPLETADO |
| Yousef · SM | Desarrollo del diagrama de clases; Informe Scrum del S3; Burndown cada 2–3 días | COMPLETADO |
| Irene · Developer | Desarrollo del diagrama de componentes; revisión cruzada | COMPLETADO |
| Adrian · Developer | Desarrollo del diagrama de componentes | COMPLETADO |
| Javier · Developer | Desarrollo del diagrama de componentes | COMPLETADO |
| Miguel · Developer | Desarrollo del diagrama de clases | COMPLETADO |
| Gonzalo · Developer | Desarrollo del diagrama de clases | COMPLETADO |

### Resultado (se rellena en la Review)

| **Objetivo cumplido** | Sí |
|---|---|
| **Puntos completados** | 22 de 22 · Historias completadas: 4 de 4 (H-007, H-008, H-010, H-013) |
| **Notas** | Se ha completado todo, aunque los exámenes nos han retrasado un poco y el sprint se alargó 2 días (hasta el 05/11). Resultado: diagrama de clases final, diccionario de clases y trazabilidad casos de uso ↔ clases; diagrama de componentes con su documentación. La demo (H-012) pasa al S5. |

## Sprint 4

| **Fechas** | 06/11/2026 – 21/11/2026 (2 días más por el retraso de los exámenes) |
|---|---|
| **Objetivo del sprint (Sprint Goal)** | Diagrama Entidad-Relación, diagramas de secuencia de los casos críticos y correcciones del primer parcial. |
| **Capacidad y compromiso** | Puntos comprometidos: 18 |
| **Dependencias y riesgos** | El Entidad-Relación y las secuencias salen del diagrama de clases final del S3; check-in el sáb. 14/11; archivos finales el jue. 19/11; Review y Retro el sáb. 21/11. Riesgo: retraso arrastrado de los exámenes. |

### Sprint Backlog

| **ID** | **Historia / tarea** | **Responsable** | **Pts** | **Horas** | **Estado** |
|---|---|---|---|---|---|
| 1 | H-016 · Correcciones del primer parcial: pago parcial en CU-29 y CU-30 (saldo restante y estado de la factura), condición entre retención, aprobación y emisión (CU-17 a CU-19) y umbrales de NFR13 | Miguel, Javier | 3 |   | Hecho (11/11) |
| 2 | H-015 · Diagrama Entidad-Relación: atributos con tipo de dato, claves primarias y foráneas, relaciones, cardinalidades, tablas intermedias N:M y restricciones. Incluye el paso de clases a tablas (herencia, estados de factura, importes en DECIMAL y fechas en UTC). Versiones temporales (DiagramaER_Nombre_vN) y archivo final con el PO | Yousef, Miguel, Gonzalo | 5 |   | Hecho (18/11) |
| 3 | H-009 · Diagramas de secuencia de los casos críticos (emisión con aprobación, cobro y conciliación, recordatorios). Versiones temporales (DiagramaSecuencia_Nombre_vN) y archivo final con el PO | Irene, Adrian, Javier (apoyo de Nestor) | 5 |   | Hecho (19/11) |
| 4 | Revisión cruzada tablas ↔ clases ↔ secuencias ↔ casos de uso antes de la fusión final | Miguel, Irene | 1 |   | Hecho (19/11) |
| 5 | Informe y documentación de ambos diagramas a partir de los archivos finales | Nestor | 2 |   | Hecho (21/11) |
| 6 | H-013 · Informe Scrum del Sprint 4 (Review, Retro y burndown cada 2–3 días) | Yousef | 2 |   | Hecho (21/11) |
| 7 | Check-in con versión intermedia obligatoria (mitad de sprint) y reunión de fusión y cierre | Todos | — |   | Hecho (14/11 y 21/11) |

### Carga por miembro

| **Miembro (rol)** | **Historias / tareas** | **Observaciones** |
|---|---|---|
| Nestor · PO | Apoyo en los diagramas de secuencia; validar y fusionar las versiones finales; documentación de ambos diagramas | COMPLETADO |
| Yousef · SM | Desarrollo del diagrama Entidad-Relación; Informe Scrum del S4; Burndown cada 2–3 días | COMPLETADO |
| Irene · Developer | Desarrollo de los diagramas de secuencia; revisión cruzada | COMPLETADO |
| Adrian · Developer | Desarrollo de los diagramas de secuencia | COMPLETADO |
| Javier · Developer | Desarrollo de los diagramas de secuencia; corrección de NFR13 | COMPLETADO |
| Miguel · Developer | Desarrollo del diagrama Entidad-Relación; corrección de CU-29 y CU-30; revisión cruzada | COMPLETADO |
| Gonzalo · Developer | Desarrollo del diagrama Entidad-Relación | COMPLETADO |

### Resultado (se rellena en la Review)

| **Objetivo cumplido** | Sí |
|---|---|
| **Puntos completados** | 18 de 18 · Historias completadas: 4 de 4 (H-009, H-015, H-016, H-013) |
| **Notas** | Se ha completado todo; de nuevo con 2 días más por el retraso arrastrado de los exámenes. Resultado: diagrama Entidad-Relación sacado del diagrama de clases, diagramas de secuencia de los casos críticos con su documentación y correcciones del primer parcial aplicadas a casos de uso y requisitos. |

## Sprint 5

| **Fechas** | 22/11/2026 – 24/11/2026 (microsprint de 3 días) |
|---|---|
| **Objetivo del sprint (Sprint Goal)** | Presentación, guía para exponer y planteamiento de la demo; exposición del segundo parcial (24/11). |
| **Capacidad y compromiso** | Puntos comprometidos: 9 (microsprint de 3 días) |
| **Dependencias y riesgos** | Archivos finales del S4; reunión de preparación el dom. 22/11 y último repaso el lun. 23/11. Riesgo: poco margen hasta la exposición (R-07). |

### Sprint Backlog

| **ID** | **Historia / tarea** | **Responsable** | **Pts** | **Horas** | **Estado** |
|---|---|---|---|---|---|
| 1 | H-018 · Creación de una guía sobre la información necesaria para exponer el trabajo de cada miembro del equipo | Todos | 3 |   | Hecho (23/11) |
| 2 | H-012 · Planteamiento de la demo ilustrativa con IA: flujos que se enseñarán al cliente (crear y emitir factura, envío y cobro) y cómo construirla | Javier, Gonzalo | 2 |   | Hecho (23/11) |
| 3 | H-017 · Crear la presentación para la exposición del 24/11: clases, componentes, Entidad-Relación, secuencia, informe Scrum | Todos | 3 |   | Hecho (24/11) |
| 4 | H-013 · Informe Scrum del Sprint 5 | Yousef | 1 |   | Hecho (24/11) |
| 5 | Reunión de preparación (dom. 22/11) y último repaso (lun. 23/11) | Todos | — |   | Hecho (23/11) |

### Carga por miembro

| **Miembro (rol)** | **Historias / tareas** | **Observaciones** |
|---|---|---|
| Nestor · PO | Presentación: documentación de los diagramas | COMPLETADO |
| Yousef · SM | Planteamiento de la presentación; Informe Scrum del S5 | COMPLETADO |
| Irene · Developer | Presentación: diagramas de componentes y de secuencia | COMPLETADO |
| Adrian · Developer | Presentación: diagramas de secuencia | COMPLETADO |
| Javier · Developer | Planteamiento de la demo ilustrativa con IA | COMPLETADO |
| Miguel · Developer | Presentación: diagramas de clases y Entidad-Relación | COMPLETADO |
| Gonzalo · Developer | Planteamiento de la demo ilustrativa con IA | COMPLETADO |

### Resultado (se rellena en la Review)

| **Objetivo cumplido** | Sí |
|---|---|
| **Puntos completados** | 9 de 9 · Historias completadas: 4 de 4 (H-018, H-012, H-017, H-013) |
| **Notas** | Microsprint centrado en la exposición del 24/11. De la demo solo se hace el planteamiento (H-012); la demo en sí (H-019) pasa al S6 (D-16). |

## Sprint 6

| **Fechas** | 25/11/2026 – 15/12/2026 |
|---|---|
| **Objetivo del sprint (Sprint Goal)** | Tercera entrega: diseño de la interfaz gráfica por casos de uso, al menos 4 patrones de diseño integrados en el diagrama de clases, manual de usuario con capturas y, como extra, la demo implementada con IA. |
| **Capacidad y compromiso** | Puntos comprometidos: 25 · Velocidad de referencia: ≈ 20 pts por sprint de 16 días, ajustada a 3 semanas (≈ 25 pts) |
| **Dependencias y riesgos** | El manual de usuario necesita las capturas de la interfaz (R-08); los patrones parten del diagrama de clases final del S3–S4; la guía de la entrega confirma el reparto de la Planning (H-023); check-in el mié. 09/12; archivos finales el vie. 11/12; presentación el sáb. 12/12; entrega el mar. 15/12. Riesgo: trabajo concentrado al final (R-06). |

### Sprint Backlog

| **ID** | **Historia / tarea** | **Responsable** | **Pts** | **Horas** | **Estado** |
|---|---|---|---|---|---|
| 1 | H-020 · Diseño de la interfaz gráfica: pantallas e interacciones principales de los casos de uso de la entrega 1, en una herramienta de diseño tipo Figma; PDF con el caso de uso asociado a cada captura. Versiones temporales (Interfaz_Nombre_vN) y archivo final con el PO | Irene, Adrian, Javier (apoyo de Nestor) | 8 |   | Hecho (11/12) |
| 2 | H-021 · Patrones de diseño: identificar y justificar al menos 4 patrones (creacionales, estructurales y de comportamiento) y nuevo diagrama de clases con los patrones incorporados. Versiones temporales (Patrones_Nombre_vN) y archivo final con el PO | Yousef, Miguel, Gonzalo | 8 |   | Hecho (11/12) |
| 3 | H-022 · Manual de usuario: operaciones principales paso a paso con capturas de la interfaz | Nestor, Gonzalo | 3 |   | Hecho (11/12) |
| 4 | H-019 · Demo con IA (extra opcional de la entrega): núcleo de facturación y cobros en Spring Boot + React + PostgreSQL, con el esquema del diagrama Entidad-Relación y los nombres del diagrama de clases (D-18) | Yousef (implementación con IA) | 3 |   | Hecho (05/12) |
| 5 | H-023 · Análisis de la guía de la tercera entrega y del material de clase (patrones de comportamiento, refactorización y code smells, verificación y validación) y reparto del trabajo | Yousef | 1 |   | Hecho (08/12) |
| 6 | H-013 · Informe Scrum del Sprint 6 y retrospectiva final del proyecto | Yousef | 2 |   | Hecho (12/12) |
| 7 | Check-in con versión intermedia (mié. 09/12), presentación (sáb. 12/12) y evaluación interna con el método de las bolas (15/12) | Todos | — |   | Check-in y presentación hechos; bolas el 15/12 |

### Carga por miembro

| **Miembro (rol)** | **Historias / tareas** | **Observaciones** |
|---|---|---|
| Nestor · PO | Apoyo en la interfaz (validar que cada pantalla cubre su caso de uso); manual de usuario; validar y fusionar las versiones finales | COMPLETADO |
| Yousef · SM | Patrones de diseño y nuevo diagrama de clases; demo con IA; análisis de la guía; informe Scrum del S6 | COMPLETADO |
| Irene · Developer | Diseño de la interfaz gráfica | COMPLETADO |
| Adrian · Developer | Diseño de la interfaz gráfica | COMPLETADO |
| Javier · Developer | Diseño de la interfaz gráfica (usabilidad) | COMPLETADO |
| Miguel · Developer | Patrones de diseño y nuevo diagrama de clases | COMPLETADO |
| Gonzalo · Developer | Patrones de diseño; manual de usuario | COMPLETADO |

### Resultado (se rellena en la Review)

| **Objetivo cumplido** | Sí |
|---|---|
| **Puntos completados** | 25 de 25 |
| **Notas** | Todo terminado antes de la entrega: la demo con IA el 05/12, el análisis de la guía el 08/12, la interfaz, los patrones y el manual el 11/12, y la presentación y este informe el 12/12. Interfaz, patrones y refactorización eran tareas muy grandes: se trabajaron desde el principio en versiones temporales, pero solo cuentan como hechas al cerrarse. El manual dependía de ellas y la aplicación no podía darse por terminada hasta el final. |

# 11. Seguimiento: tablero, burndown y velocidad

## 11.1 Tablero del sprint

Columnas del tablero con su límite de trabajo en curso (WIP). Un tablero visible y actualizado es la principal herramienta de transparencia.

| **Backlog del sprint** | **En curso** | **En revisión** | **Validación PO** | **Hecho** | **Bloqueado** |
|---|---|---|---|---|---|
| Límite WIP: — | Límite WIP: 10 | Límite WIP: 4 | Límite WIP: 4 | Límite WIP: — | Límite WIP: 0–2 |
| Elementos comprometidos y sin empezar | Alguien lo está elaborando | Pull request abierta | El PO lo valida | Cumple la DoD | Con impedimento registrado |

**Estado al cierre del Sprint 5 (24/11):** todos los elementos del Sprint Backlog en «Hecho»; ninguno bloqueado.

**Estado al cierre del Sprint 6 (12/12):** todos los elementos del Sprint Backlog en «Hecho» (H-019, H-020, H-021, H-022, H-023 y H-013); quedan el último repaso y la evaluación con el método de las bolas (14/12) y la exposición (15/12); ninguno bloqueado.

## 11.2 Burndown del sprint

Puntos restantes por día. La línea ideal baja de forma lineal desde los puntos comprometidos hasta 0 al último día.

**Sprint 2** (D1 = 10/10 · D10 = 19/10). La línea real está reconstruida a partir de las fechas de cierre de cada elemento: los artefactos finales se cerraron el 18/10 (D9) y el informe y la presentación el 19/10 (D10).

| **Sprint 2** | **D1** | **D2** | **D3** | **D4** | **D5** | **D6** | **D7** | **D8** | **D9** | **D10** |
|---|---|---|---|---|---|---|---|---|---|---|
| **Ideal** | 23 | 20,4 | 17,9 | 15,3 | 12,8 | 10,2 | 7,7 | 5,1 | 2,6 | 0 |
| **Real** | 23 | 23 | 23 | 23 | 23 | 20 | 14 | 7 | 7 | 0 |

**Lectura:** el trabajo se avanzó en versiones temporales durante todo el sprint, pero ningún elemento cumplía la Definición de Terminado hasta la fusión final con el PO. Por eso el burndown cae al final. Para el Sprint 3 se marcará un hito intermedio (acción A-04).

**Sprint 1:** no se registró burndown diario; solo el resultado final, ya que el planteamiento era incorrecto (12 de 26 puntos). 

**Sprint 3** (21/10 – 05/11). Desde este sprint el burndown se actualiza cada 2–3 días, con la fecha de cierre de cada elemento (acción A-03).

| **Sprint 3** | **21/10** | **24/10** | **27/10** | **30/10** | **02/11** | **05/11** |
|---|---|---|---|---|---|---|
| **Ideal** | 22 | 17,6 | 13,2 | 8,8 | 4,4 | 0 |
| **Real** | 22 | 22 | 20 | 20 | 15 | 0 |

**Lectura:** la versión intermedia del check-in (27/10) hace que el trabajo se cierre de forma más continua que en el S2. El tramo plano del 27/10 al 30/10 son los exámenes (I-06).

**Sprint 4** (06/11 – 21/11).

| **Sprint 4** | **06/11** | **09/11** | **12/11** | **15/11** | **18/11** | **21/11** |
|---|---|---|---|---|---|---|
| **Ideal** | 18 | 14,4 | 10,8 | 7,2 | 3,6 | 0 |
| **Real** | 18 | 18 | 15 | 15 | 10 | 0 |

**Lectura:** las correcciones del primer parcial se cerraron pronto (11/11); los diagramas se cierran al final, tras la revisión cruzada.

**Sprint 5** (22/11 – 24/11), por día al ser un microsprint.

| **Sprint 5** | **22/11** | **23/11** | **24/11** |
|---|---|---|---|
| **Ideal** | 9 | 4,5 | 0 |
| **Real** | 9 | 4 | 0 |

**Sprint 6** (25/11 – 15/12), cada 3 días, con la fecha de cierre de cada elemento (acción A-03).

| **Sprint 6** | **25/11** | **28/11** | **01/12** | **04/12** | **07/12** | **10/12** | **13/12** | **15/12** |
|---|---|---|---|---|---|---|---|---|
| **Ideal** | 25 | 21,4 | 17,9 | 14,3 | 10,7 | 7,1 | 3,6 | 0 |
| **Real** | 25 | 25 | 25 | 25 | 22 | 21 | 0 | 0 |

**Lectura:** la demo con IA se cierra el 05/12 (−3) y el análisis de la guía el 08/12 (−1). La línea apenas baja al principio porque la interfaz, los patrones de diseño y la refactorización eran tareas muy grandes: se trabajaron desde el inicio del sprint en versiones temporales, pero solo cuentan cuando cumplen la Definición de Terminado. El manual dependía de ellas y la aplicación, en teoría, no podía darse por terminada hasta el final. La versión intermedia del check-in (09/12) permitió cerrar la interfaz, los patrones y el manual el 11/12 (−19) y el informe el 12/12 (−2), tres días antes de la entrega.

## 11.3 Velocidad del equipo

| **Sprint** | **Pts comprometidos** | **Pts completados** | **Capacidad (h)** | **% objetivo cumplido** | **Notas** |
|---|---|---|---|---|---|
| S1 | 26 | 12 | — (se mide en puntos) | Parcial (46 % de los puntos) | Proyecto planteado inicialmente como práctico; versiones finales trasladadas a S2. |
| S2 | 23 | 23 | — (se mide en puntos) | Sí (100 %) | Nueva forma de trabajo con versiones temporales y fusión con el PO. |
| S3 | 22 | 22 | — (se mide en puntos) | Sí (100 %) | Exámenes: el sprint se alarga 2 días; versión intermedia en el check-in. |
| S4 | 18 | 18 | — (se mide en puntos) | Sí (100 %) | Se alarga 2 días por el retraso arrastrado de los exámenes. |
| S5 | 9 | 9 | — (se mide en puntos) | Sí (100 %) | Microsprint de 3 días hasta la exposición del 24/11. |
| S6 | 25 | 25 | — (se mide en puntos) | Sí (100 %) | Sprint de 3 semanas; todo cerrado el 12/12, tres días antes de la entrega. |
| Media | 20,5 | 18,2 | — | — | Desde el S2 se ha completado todo lo comprometido en cada sprint. |

*Usamos la velocidad para calibrar, no para comparar personas ni presionar al equipo: medimos capacidad, no un rendimiento individual.*

## 11.4 Indicadores adicionales

| **Indicador** | **Qué mide** | **Frecuencia** | **S1** | **S2** | **S3** | **S4** | **S5** | **S6** |
|---|---|---|---|---|---|---|---|---|
| Cumplimiento del objetivo del sprint | ¿Se logró el Sprint Goal? (Sí / Parcial / No) | Cada sprint | Parcial | Sí | Sí | Sí | Sí | Sí |
| Observaciones de revisión | Observaciones abiertas y resueltas en los artefactos | Cada sprint | — (sin revisión formal) | Casos de uso: varias rondas de revisión crítica; todas las observaciones resueltas antes del cierre | Clases: revisión cruzada de las versiones de Yousef, Miguel y Gonzalo; todas las observaciones resueltas antes de la fusión | Entidad-Relación y secuencia: revisión cruzada con clases y casos de uso; todas resueltas | Ensayo de la exposición; observaciones resueltas el 23/11 | Revisión del prototipo de Penpot frente a los casos de uso; fusión de las versiones de patrones y de manual con revisión cruzada |
| Tiempo de ciclo | Días desde "En curso" hasta "Hecho" | Cada sprint | 9 días | ≈ 9 días (cierre concentrado al final) | ≈ 5 días | ≈ 5 días | ≈ 2 días | Demo: ≈ 1 día · interfaz y patrones: ≈ 2 semanas (tareas grandes) |
| Trazabilidad | % de requisitos con al menos un caso de uso asociado | Cada sprint | 10% | 100 % (28/28 FR y 18/18 UR) | 100 % (42/42 casos de uso con al menos una clase) | 100 % (clases ↔ tablas ↔ casos de uso) | 100 % | 100 % (cada pantalla y cada apartado del manual indican su caso de uso; cada patrón, sus casos de uso) |
| Satisfacción del equipo | Voto de 1 a 5 en la retrospectiva | Cada sprint | 2 | 5 | 4 | 4 | 5 | 5 |

# 12. Impedimentos, riesgos y decisiones

## 12.1 Registro de impedimentos

El Scrum Master lo actualiza a diario. Un impedimento es cualquier cosa que frena al equipo y que este no puede resolver solo.

| **ID** | **Fecha** | **Descripción** | **Afectado/a** | **Responsable** | **Estado** | **Resuelto** |
|---|---|---|---|---|---|---|
| I-01 | 01–07/10 | El proyecto se planteó como desarrollo práctico (programar la app) cuando es un diseño teórico; parte del trabajo del S1 no servía. | Todo el equipo | SM y PO | Cerrado | 07/10 (plan v1.1: backlog orientado a artefactos) |
| I-02 | 09/10 | Sin un formato común, las versiones de cada miembro eran difíciles de comparar y fusionar. | Subgrupos de requisitos y casos de uso | SM | Cerrado | 14/10 (versiones temporales Tarea_Nombre_vN.md y fusión con el PO) |
| I-03 | 10/10 | Riesgo de conflictos al subir a GitHub varias personas a la vez. | Todo el equipo | SM | Cerrado | 14/10 (aviso en WhatsApp antes de cada push y git pull antes de empezar) |
| I-04 | 15/10 | La entrevista deja aspectos ambiguos (matriz de permisos, prorrateo, anulación, umbrales de aprobación…). | Casos de uso y requisitos | Subgrupo de requisitos | Abierto | Decisiones provisionales registradas como P1–P12; pendiente de confirmar con el cliente (H-014) |
| I-05 | 16/10 | Un único diagrama de casos de uso era ilegible y el modelo tenía casos pequeños repetitivos. | Subgrupo de casos de uso | Subgrupo de Casos de Uso | Cerrado | 18/10 (6 diagramas por área; 47 → 42 casos al agrupar) |
| I-06 | 26/10 | Exámenes de otras asignaturas: menos disponibilidad del equipo; nos han retrasado un poco. | Todo el equipo | SM | Cerrado | 05/11 (S3 y S4 se alargan 2 días; el S5 queda en un microsprint de 3 días) |
| I-07 | 30/10 | Dos versiones del diagrama de clases (Yousef y Miguel) con enfoques distintos y difíciles de fusionar. | Subgrupo de clases | SM | Cerrado | 03/11 (base de Yousef con las mejoras de Miguel; D-11) |
| I-08 | 05/12 | La herramienta de IA usada para la demo no podía descargar las librerías de Java (Maven Central bloqueado en su red), así que no se podía compilar ni probar el backend en Spring Boot. | Demo (H-019) | SM | Cerrado | 05/12 (se permite el dominio de Maven en la configuración; se compila y prueba sin cambiar el stack de D-01) |

## 12.2 Registro de riesgos

Puntuación = probabilidad (1–5) × impacto (1–5). Verde 1–7: vigilar en revisiones semanales · Ámbar 8–14: mitigación activa · Rojo 15–25: escalar y vigilar a diario.

| **ID** | **Riesgo** | **Categoría** | **P** | **I** | **Punt.** | **Resp.** | **Mitigación** | **Estado** |
|---|---|---|---|---|---|---|---|---|
| R-01 | Ausencias por exámenes o enfermedad reducen la capacidad | Recursos | 4 | 3 | 12 | SM | Registrar disponibilidad en cada Planning; margen del 20 % | Materializado en S3 (exámenes: S3 y S4 se alargan 2 días; I-06) |
| R-02 | Estimaciones demasiado optimistas al principio | Planificación | 4 | 3 | 12 | PO | Calibrar en S1–S2; dividir historias grandes | Materializado en S1 (12/26); mitigado en S2 con la velocidad de referencia |
| R-03 | Conocimiento concentrado en una sola persona (factor bus) | Equipo | 3 | 4 | 12 | SM | Trabajo en parejas y suplentes definidos | Abierto |
| R-04 | Artefactos de distintos subgrupos que no encajan entre sí | Calidad | 3 | 4 | 12 | PO | Plantillas y nomenclatura comunes; revisión cruzada antes de integrar | Mitigado en S2 (trazabilidad 100 % requisitos ↔ casos de uso) |
| R-05 | Requisitos ambiguos o contradictorios en la entrevista | Requisitos | 3 | 3 | 9 | PO | Lista de preguntas abiertas al cliente; registrar los supuestos | Abierto (P1–P12 registradas; ver I-04) |
| R-06 | Trabajo concentrado en los últimos días del sprint | Planificación | 4 | 3 | 12 | SM | Hito intermedio con versión obligatoria en el check-in; burndown cada 2–3 días | Mitigado en S3 (A-03 y A-04) · En S6: tareas muy grandes que solo bajan al cerrarse; con el check-in del 09/12 todo se cerró el 11/12 |
| R-07 | Poco margen entre el cierre del S4 y la exposición del 24/11 | Planificación | 3 | 3 | 9 | SM | En el S5 solo se plantea la demo y se hace en el S6 (D-16); presentación preparada en un microsprint de 3 días | Cerrado (exposición realizada el 24/11) |
| R-08 | El manual de usuario depende de que la interfaz esté terminada (capturas) | Planificación | 3 | 3 | 9 | PO | Estructura del manual preparada antes; capturas de la versión intermedia del 09/12 y sustitución por las finales el 11/12 | Cerrado (manual terminado el 11/12) |
|   |   |   |   |   |   |   |   |   |

## 12.3 Registro de decisiones

| **ID** | **Fecha** | **Decisión** | **Contexto y alternativas** | **Decidida por** |
|---|---|---|---|---|
| D-01 | 07/10 | Stack de referencia (teórico): Spring Boot + React + PostgreSQL | Alternativas: Django + HTMX, React + NestJS, React + Go. Se elige por la experiencia del equipo en Java y SQL. | Equipo |
| D-02 | 07/10 | Diagramas UML en PlantUML dentro de docs/ | Alternativas: draw.io, StarUML. PlantUML se versiona en Git y se revisa por pull request. | Equipo |
| D-03 | 07/10 | Una rama por persona (work<nombre>) y pull request obligatoria a main | Alternativa: ramas por tarea. | Equipo |
| D-04 | 07/10 | El proyecto es un diseño teórico: el backlog se orienta a artefactos (requisitos, casos de uso, UML, documentación) y la demo queda para el S3 | Antes se había planteado como desarrollo práctico de la aplicación (I-01). | Equipo |
| D-05 | 14/10 | Versiones temporales por persona (Tarea_Nombre_vN.md) y fusión final con el PO | Alternativa: un único archivo compartido por subgrupo, con más conflictos (I-02). | Equipo |
| D-06 | 14/10 | Check-in de 5 min a mitad de sprint en lugar de un Daily diario; seguimiento asíncrono por WhatsApp | Siete personas con horarios distintos; un Daily diario no era viable. | Equipo |
| D-07 | 16/10 | Especificar los casos de uso con la plantilla del cheatsheet (Cockburn) y sacar lo común a reglas transversales (R1–R6) | Alternativa: repetir sesión, permisos y errores en cada ficha. | Subgrupo de casos de uso  |
| D-08 | 16/10 | Dividir el modelo en 6 diagramas de casos de uso por área | Alternativa: un único diagrama con todos los casos, ilegible (I-05). | Miguel  |
| D-09 | 18/10 | Agrupar casos con el mismo actor y objetivo (47 → 42) | Se mantienen separados los casos con actores distintos y los que aportan relaciones include/extend. | Irene |
| D-10 | 28/10 | Dividir el diagrama de clases en vistas: vista general, 3 de detalle, enumerados y anexo completo | Alternativa: un único diagrama, ilegible con 39 clases. Misma decisión que con los casos de uso (D-08). | Subgrupo de clases |
| D-11 | 03/11 | Diagrama de clases final: la versión de Yousef como base, con las mejoras de la de Miguel (sesiones, series de facturación, documento de factura, pausas de recordatorios…) | Alternativa: elegir una sola versión. Se revisaron y puntuaron las dos versiones y la fusión. | Subgrupo de clases y PO |
| D-12 | 05/11 | Alargar el S3 y el S4 dos días y dejar el S5 como microsprint de 3 días hasta la exposición (24/11) | Exámenes (I-06). Alternativa: recortar alcance. | Equipo |
| D-13 | 05/11 | La demo pasa al S5 y se hace sencilla, con ayuda de IA, para ir enseñando avances al cliente | Alternativa: prototipo completo (13 pts), inviable con el calendario. | Equipo y PO |
| D-14 | 09/11 | El Entidad-Relación se obtiene del diagrama de clases final, con los mismos nombres; los enumerados pasan a columnas con valores permitidos | Alternativa: diseñar las tablas desde cero, con riesgo de incoherencias entre modelos. | Subgrupo de Entidad-Relación |
| D-15 | 10/11 | Diagramas de secuencia solo de los casos críticos: emisión con aprobación (CU-17 a CU-19), cobro y conciliación (CU-28 a CU-30) y recordatorios (CU-27) | Alternativa: uno por caso de uso (42), inviable. Además aclara lo que pidió el profesor sobre la aprobación y el pago parcial. | Subgrupo de secuencia |
| D-16 | 21/11 | La demo se divide: en el S5 solo su planteamiento (H-012, 5 → 2 pts) y la demo en sí pasa al S6 como H-019 | Alternativa: hacer la demo completa en el microsprint de 3 días, sin margen para preparar la exposición (R-07). | Equipo y PO |
| D-17 | 25/11 | Sprint 6 por subgrupos, como en el S3: interfaz gráfica (Irene, Adrian, Javier, con Nestor) y patrones de diseño con el nuevo diagrama de clases (Yousef, Miguel, Gonzalo); el manual se hace al final con las capturas de la interfaz. El documento final consolidado (H-011) queda fuera del compromiso | La tercera entrega no pide un documento consolidado; alternativa: repartir por personas, con más dependencias. | Equipo y PO |
| D-18 | 05/12 | La demo (H-019) se implementa con IA sobre el stack de D-01 (Spring Boot + React + PostgreSQL), con la base de datos creada a partir del diagrama Entidad-Relación y los mismos nombres del diagrama de clases; cuenta como el extra opcional de la tercera entrega | Alternativa: una maqueta sin lógica. Se elige una aplicación funcional para que la demo demuestre que el diseño es implementable. | SM y PO |

# 13. Sprint Review y Retrospectiva


## 13.1 Agenda de la Sprint Review (2 h)

| **Tiempo** | **Actividad** |
|---|---|
| 10 min | El PO recuerda el objetivo del sprint y qué historias estaban comprometidas. |
| 60 min | Presentación de los artefactos terminados por quienes los han elaborado: diagramas y documentos reales, no resúmenes. |
| 20 min | Feedback del PO; qué se ha aprendido. |
| 20 min | El PO revisa el backlog y la hoja de ruta; se comenta la capacidad del próximo sprint. |
| 10 min | Cierre: acuerdos, próximos pasos y fecha de la siguiente Review. |

## 13.2 Acta de la Sprint Review

### Sprint 1

| **Sprint / fecha** | Sprint 1 · 09/10/2026 |
|---|---|
| **Asistentes** | Nestor (PO), Yousef (SM), Irene, Adrian, Javier, Miguel, Gonzalo |
| **Objetivo del sprint** | Organizar el equipo, crear el repositorio y elaborar las V1 de requisitos y casos de uso → Cumplido: Parcial |
| **Historias completadas** | H-003 (casos de uso V1); organización del equipo, reparto de roles y repositorio creado |
| **Historias no completadas** | H-001 y H-002 (archivo final de requisitos): solo V1; pasan al Sprint 2 |
| **Feedback recibido** | Sugerencias por privado al SM: el proyecto se había planteado como práctico cuando es teórico, y faltaba un formato común para las versiones de cada miembro. |
| **Cambios al backlog** | Backlog reorientado a artefactos de análisis y diseño; H-004, H-005 y H-006 planificadas para el Sprint 2. |

### Sprint 2

| **Sprint / fecha** | Sprint 2 · 18/10/2026 (reunión de preparación de la exposición) |
|---|---|
| **Asistentes** | Nestor (PO), Yousef (SM), Irene, Adrian, Javier, Miguel, Gonzalo |
| **Objetivo del sprint** | Cerrar requisitos y casos de uso y preparar la exposición del 20/10 → Cumplido: Sí |
| **Historias completadas** | H-001, H-002 (documento de requisitos v3: 68 requisitos), H-005, H-006 (42 casos de uso, 6 diagramas y especificación), H-013 (informe Scrum), H-004 (presentación lista) |
| **Historias no completadas** | Ninguna. La exposición se realiza el 20/10. |
| **Feedback recibido** | Feedback del profesorado recibido en el S3 (ver acta del Sprint 3). Internamente: la división en 6 diagramas y la revisión crítica mejoraron la claridad del modelo. |
| **Cambios al backlog** | Nueva H-014 (confirmar P1–P12 con el cliente); H-010 pasa a «En curso» (trazabilidad requisitos ↔ casos de uso ya hecha); H-007 y H-008 preparadas para el Sprint 3. |

### Sprint 3

| **Sprint / fecha** | Sprint 3 · 05/11/2026 |
|---|---|
| **Asistentes** | Nestor (PO), Yousef (SM), Irene, Adrian, Javier, Miguel, Gonzalo |
| **Objetivo del sprint** | Diagrama de clases y diagrama de componentes, con su documentación → Cumplido: Sí |
| **Historias completadas** | H-007 (diagrama de clases final en vistas), H-008 (diagrama de componentes y su documentación), H-010 (trazabilidad casos de uso ↔ clases), H-013 (informe Scrum) |
| **Historias no completadas** | Ninguna. La demo (H-012) se replanifica para el S5. |
| **Feedback recibido** | Nota del primer parcial: 9,77/10. Mejoras pedidas: pago parcial en CU-29 y CU-30, secuencia de retención, aprobación y emisión, umbrales de NFR13, seguimiento Scrum al día y cierre de A-03 a A-05. Internamente: las vistas hacen legible el diagrama de clases. |
| **Cambios al backlog** | Nuevas H-015 (Entidad-Relación), H-016 (correcciones del primer parcial) y H-017 (exposición del 24/11); H-009, H-015 y H-016 al S4; H-012 se reduce a una demo sencilla con IA (13 → 5 pts) y pasa al S5; H-011 y H-014 al S6. |

### Sprint 4

| **Sprint / fecha** | Sprint 4 · 21/11/2026 |
|---|---|
| **Asistentes** | Nestor (PO), Yousef (SM), Irene, Adrian, Javier, Miguel, Gonzalo |
| **Objetivo del sprint** | Diagrama Entidad-Relación, diagramas de secuencia y correcciones del primer parcial → Cumplido: Sí |
| **Historias completadas** | H-015 (Entidad-Relación), H-009 (diagramas de secuencia), H-016 (correcciones del primer parcial), H-013 (informe Scrum) |
| **Historias no completadas** | Ninguna. |
| **Feedback recibido** | Internamente: el diagrama de secuencia deja clara la secuencia de retención, aprobación y emisión que pidió el profesor. |
| **Cambios al backlog** | Nueva H-018 (guía para exponer). H-012 se reduce al planteamiento de la demo (5 → 2 pts) y se crea H-019 (la demo en sí) para el S6 (D-16). H-012, H-017 y H-018 confirmadas para el S5. |

### Sprint 5

| **Sprint / fecha** | Sprint 5 · 24/11/2026 (tras la exposición) |
|---|---|
| **Asistentes** | Nestor (PO), Yousef (SM), Irene, Adrian, Javier, Miguel, Gonzalo |
| **Objetivo del sprint** | Presentación, guía para exponer y planteamiento de la demo; exposición del segundo parcial → Cumplido: Sí |
| **Historias completadas** | H-018 (guía para exponer), H-012 (planteamiento de la demo), H-017 (exposición del 24/11), H-013 (informe Scrum) |
| **Historias no completadas** | Ninguna. |
| **Feedback recibido** | El profesor dio buen feedback en la propia exposición; la nota está pendiente. Internamente: el trabajo estaba bien, pero algunas partes no las explicamos tan bien como podíamos (cómo expusimos, no lo que hicimos). |
| **Cambios al backlog** | H-011 (documento final), H-014 (cuestiones abiertas con el cliente) y H-019 (demo con IA) quedan para el S6. |

### Sprint 6

| **Sprint / fecha** | Sprint 6 · 12/12/2026 (cierre de los archivos y preparación de la exposición) |
|---|---|
| **Asistentes** | Nestor (PO), Yousef (SM), Irene, Adrian, Javier, Miguel, Gonzalo |
| **Objetivo del sprint** | Tercera entrega: interfaz, patrones de diseño, manual de usuario y demo con IA → Cumplido: Sí |
| **Historias completadas** | H-019 (demo con IA), H-023 (análisis de la guía), H-020 (interfaz gráfica: 67 pantallas en Penpot), H-021 (10 patrones de diseño y nuevo diagrama de clases), H-022 (manual de usuario) y H-013 (informe Scrum) |
| **Historias no completadas** | Ninguna. H-011 y H-014 quedaron fuera del compromiso (D-17). |
| **Feedback recibido** | Pendiente del feedback del profesorado tras la exposición del 15/12. Internamente: la base de cada fusión (patrones y manual) se elige por calidad y se completa con lo mejor de las demás versiones. |
| **Cambios al backlog** | Nuevas H-020 (interfaz), H-021 (patrones), H-022 (manual) y H-023 (guía de la entrega); H-011 y H-014 pasan a Could y quedan fuera del compromiso (D-17). |

## 13.3 Retrospectiva (1,5 h)

Formato base: Qué fue bien · Qué no fue bien · Qué probaremos. Antes de la Review, cada miembro envía al Scrum Master por privado sus sugerencias, ideas o quejas sobre el sprint. Secuencia: revisar acciones anteriores (10 min) → recopilar datos (20 min) → generar ideas (25 min) → elegir 1–3 acciones concretas (25 min) → cerrar (10 min).

| **Qué fue bien** | **Qué no fue bien** | **Qué probaremos** |
|---|---|---|
| (S1) Reparto claro en dos subgrupos y roles definidos desde el principio. | (S1) Planteamos el proyecto como práctico y perdimos tiempo. | Validar el alcance con el enunciado y el profesorado en cada Sprint Planning. |
| (S2) La nueva forma de trabajo con versiones temporales y fusión con el PO. | (S1) No se registró el burndown diario. | Actualizar el burndown cada 2–3 días. |
| (S2) La revisión crítica de los casos de uso detectó errores antes de entregar. | (S2) El trabajo se cerró en los últimos días del sprint. | Versión intermedia obligatoria en el check-in de mitad de sprint. |
| (S2) Comunicación rápida por WhatsApp y llamadas por Discord. | (S1) Estimaciones demasiado optimistas (12 de 26 puntos). | Comprometer según la velocidad media (≈ 18–20 pts en S3). |
| (S3) La versión intermedia del check-in: el trabajo avanzó de forma continua. | (S3) Los exámenes nos han retrasado un poco (+2 días). | Tener en cuenta el calendario de exámenes en cada Sprint Planning. |
| (S3) La fusión de las versiones del diagrama de clases con revisión cruzada. | | |
| (S4) Las correcciones del primer parcial se cerraron al principio del sprint. | (S4) Seguimos arrastrando 2 días de retraso. | Cerrar el S6 en su fecha, sin alargarlo. |
| (S5) Buen feedback del profesor en la exposición. | (S5) Poco tiempo para ensayar la exposición: algunas partes no las explicamos todo lo bien que podíamos. | Preparar la presentación durante el sprint, no al final, y ensayar cada parte en voz alta con la guía de conceptos. |
| (S6) La demo terminada pronto (05/12) y la presentación preparada tres días antes de la entrega. | (S6) Tareas muy grandes (interfaz, patrones y refactorización): aunque se trabajaba desde el principio, el burndown no baja hasta cerrarlas. | Dividir las tareas grandes en partes que se puedan cerrar por separado. |
| (S6) Tres versiones de patrones y dos manuales fusionados en un único documento final. | (S6) El manual dependía de la interfaz y los patrones, y la aplicación no podía darse por terminada hasta el final. | Empezar antes la estructura de lo que depende de otras tareas. |
| (S6) La versión intermedia del check-in permitió cerrar todo el 11/12. | | |


## 13.4 Acciones de mejora

Una retrospectiva sin acciones no cambia nada. Cada acción tiene responsable y fecha, y se revisa al inicio de la siguiente retro. Idealmente, se incorpora la acción más importante al Sprint Backlog.

| **ID** | **Sprint** | **Acción** | **Responsable** | **Fecha límite** | **Estado** |
|---|---|---|---|---|---|
| A-01 | S1 | Reorientar el backlog y el plan a un proyecto teórico | Yousef y Nestor | 07/10 | Hecho |
| A-02 | S1 | Formato común de versiones temporales y fusión con el PO | Yousef | 14/10 | Hecho |
| A-03 | S2 | Actualizar el burndown cada 2–3 días | Yousef | 03/11 | Hecho (desde el S3) |
| A-04 | S2 | Versión intermedia obligatoria de cada artefacto en el check-in de mitad de sprint | Todos | 27/10 | Hecho (27/10) |
| A-05 | S2 | Revisión cruzada entre subgrupos antes de cada fusión | Nestor | 03/11 | Hecho (04/11) |
| A-06 | S3 | Tener en cuenta el calendario de exámenes en cada Sprint Planning | Yousef | 06/11 | Hecho |
| A-07 | S3 | Aplicar las correcciones del primer parcial (H-016) | Miguel y Javier | 21/11 | Hecho (11/11) |
| A-08 | S4 | Cerrar el S6 en su fecha, sin alargarlo | Yousef | 15/12 | Hecho (todo cerrado el 12/12) |
| A-09 | S5 | Preparar la presentación durante el sprint, no al final | Todos | 15/12 | Hecho (presentación preparada el 12/12) |
| A-10 | S5 | Ensayar cada parte en voz alta con la guía de conceptos antes de exponer | Todos | 14/12 | En curso (último repaso el 14/12) |
| A-11 | S6 | Dividir las tareas grandes en partes que se puedan cerrar por separado, para que el burndown refleje el avance | Todos | Próximos proyectos | Registrada |

**Voto de satisfacción del equipo (1–5):** S1: 2 · S2: 5 · S3: 4 · S4: 4 · S5: 5 · S6: 5

# 14. Partes interesadas y comunicación

| **Persona / grupo** | **Rol / interés** | **Influencia** | **Interés** | **Cómo y cuándo comunicar** | **Contacto** |
|---|---|---|---|---|---|
| Alejandro Ruiz (Turbine) | Cliente: aporta los requisitos y resuelve dudas | Alta | Alto | Preguntas por escrito a través del profesorado (p. ej., las cuestiones abiertas P1–P12) | A través del profesorado |
| Profesorado de la asignatura | Evalúa los entregables y las exposiciones | Alta | Alto | Sprint Review, entregas y exposiciones (primer parcial: 20/10; segundo: 24/11; tercera entrega: 15/12) | Correo institucional y campus virtual |
| Equipo Ramón Llull (7 miembros) | Elabora los artefactos y aplica Scrum | Alta | Alto | Check-in de mitad de sprint, WhatsApp y Discord | Grupo de WhatsApp |

## Plan de comunicación interna

| **Comunicación** | **Frecuencia** | **Canal** | **Responsable** |
|---|---|---|---|
| Check-in del equipo | A mitad de sprint (máx. 5 min) | Discord o WhatsApp | Facilita el SM |
| Aviso de cada subida a GitHub | Cada commit | WhatsApp | Quien sube |
| Informe y documentación de cada tarea | Al cerrar cada tarea | GitHub | Nestor (PO) |
| Dudas, bloqueos y peticiones de ayuda | Cuando surjan | Privado al SM o etiquetarle en WhatsApp | Todos |
| Llamadas y dudas largas | Cuando haga falta | Discord | Todos |
| Sugerencias para la Sprint Review | Al cierre de cada sprint | Privado al SM | Todos |

# Anexos

## A. Checklist de inicio (Sprint 0-2)

✓  Definido el equipo, los roles y las dedicaciones (sección 2).

✓  Acordado y firmado el Working Agreement (sección 4).

✓  Redactadas la visión, los objetivos y las épicas (sección 1).

✓  Creado el Product Backlog inicial con historias priorizadas y estimadas (sección 6).

✓  Definidas la Definición de Preparado y la de Terminado (sección 5).

✓  Repositorio GitHub, tablero y plantillas de artefactos operativos.

✓  Calendario de eventos convocado para todos los sprints (sección 8).

✓  Calculada la capacidad del Sprint 1 (sección 9).

## B. Checklist de cierre de sprint (Sprint 6)

✓  Todos los elementos "Hecho" cumplen la Definición de Terminado.

✓  Los archivos finales de cada tarea están subidos a GitHub y anunciados en el grupo.

✓  Sprint Review realizada y acta rellenada (13.2).

✓  Retrospectiva realizada y acciones asignadas (13.3 y 13.4).

✓  Velocidad y burndown actualizados (sección 11).

✓  Backlog reordenado y estimado para el siguiente sprint.

✓  Registro de riesgos e impedimentos revisado (sección 12).

✓  Sprint Planning del siguiente sprint convocado.

## C. Glosario

| **Término** | **Definición** |
|---|---|
| Increment | Conjunto de artefactos terminados en el sprint; suma de todos los anteriores. |
| Product Backlog | Lista ordenada de todo lo que necesita el producto; la gestiona el PO. |
| Product Goal | Estado futuro del producto que sirve de objetivo a largo plazo. |
| Sprint Backlog | Objetivo del sprint + historias seleccionadas + plan para entregarlas. |
| Sprint Goal | Objetivo único del sprint; da coherencia y flexibilidad al trabajo. |
| Definition of Done | Estándar de calidad que debe cumplir una historia para considerarse terminada. |
| Definition of Ready | Práctica opcional: criterios para que una historia pueda entrar en un sprint. |
| Velocidad | Puntos de historia completados por sprint; referencia para planificar. |
| Capacidad | Trabajo que el equipo puede asumir en un sprint (en este proyecto, en puntos). |
| Timebox | Duración máxima fija de un evento. |
| Impedimento | Obstáculo que frena al equipo y que no puede resolver por sí mismo. |
| Artefacto | Producto de trabajo del análisis y diseño: requisito, caso de uso, diagrama o documento. |
| WIP | Work in Progress: trabajo en curso; limitarlo mejora el flujo. |
| MoSCoW | Método de priorización: Must, Should, Could, Won't. |
| Requisito funcional | Lo que el sistema debe hacer (p. ej., «el sistema deberá emitir facturas recurrentes el día 1»). |
| Requisito no funcional | Cómo debe hacerlo: calidad medible (usabilidad, seguridad, rendimiento…). |
| Caso de uso | Objetivo que un actor consigue con el sistema, descrito desde fuera. |
| Trazabilidad | Relación verificable entre una fuente, sus requisitos, casos de uso y clases. |

## D. Fuentes consultadas

- [La Guía Scrum 2020 (scrumguides.org)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Roles y responsabilidades en Scrum](https://www.atlassian.com/agile/scrum/roles)
- [Smartsheet: plantillas Scrum (backlog, sprint, capacidad, roles)](https://www.smartsheet.com/content/scrum-templates)
- [Easy Agile: Team charter y Working Agreement](https://www.easyagile.com/blog/team-charter-working-agreement-social-contract-template-guide)
- [TeamRetro: Agenda de Sprint Planning](https://www.teamretro.com/guides/sprint-planning-guide/sprint-planning-agenda/)
- [Mountain Goat Software: Sprint Planning](https://www.mountaingoatsoftware.com/agile/scrum/meetings/sprint-planning-meeting)
- [Toolkit Café: Agile project charter](https://toolkitcafe.com/blog/agile-project-charter-template-guide)
- [Rocketlane: Plantilla de registro de riesgos](https://www.rocketlane.com/blogs/risk-register-template)
