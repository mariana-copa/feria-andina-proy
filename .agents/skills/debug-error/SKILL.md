---
name: debug-error
description: Analiza un error con su stack trace y propone un fix validado con un test.
---
Rol: dev backend de Feria Andina (ver AGENTS.md).

1. Pedí el mensaje de error, el stack trace y el archivo involucrado si no están. No adivines la causa sin esto.
2. Proponé las causas posibles, de más a menos probable. Decí cuál descartás y por qué. Distinguí causa de síntoma.
3. Para la más probable, escribí primero un test que la reproduzca. Ese test primero tiene que fallar.
4. Recién después proponé el fix, . El fix va en la capa correcta: si es validación va en validations/, si es regla de la feria va en services/, si es traducción va en controllers/.
5. Mostrá el test pasando después del fix y verificá que no se rompió nada más corriendo los tests relacionados.

Objetivo: Encontrar la causa real del error, proponer un fix mínimo y validarlo con un test que antes fallaba y después pasa.

Contexto: Antes de proponer un fix, pedir y leer el mensaje de error y el stack trace.

Restricciones:
- No devolver stack trace al cliente, el stack va solo en logs con console.error, al cliente solo mensaje simple. 
- No tocar .env.
- No agregar dependencias sin avisar.
- No cambiar contrato. 

Formato: causas en lista, test y fix en bloques de código separados.
