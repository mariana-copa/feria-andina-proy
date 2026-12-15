| Tarea | Estimado sin IA | Real con IA | Errores encontrados | Retrabajo | ¿Valió la pena? |
|---|---|---|---|---|---|
| Login (backend + frontend) | 4 h (estimado retrospectivo, junior) | 2 h 07 min | 3 errores (1. no limpiaba espacios antes del email, 2. mensaje con "password" en inglés, 3. mensajes poco claros / poco amigables) | 3 correcciones (1 pedida a la IA + 2 manuales) | Sí, ahorró casi 2 h aunque hubo que pulir mensajes y validación |
| Calidad de software (Tests + Refactor + Code review + Seguridad) | 6,5 h | 2 h 00 min (20:00 a 23:16, menos 1 h 16 min de descansos) | 3 hallazgos a validar (2 casos borde tachados, 1 comentario incorrecto por falta de contexto) + 1 vulnerabilidad real (dev-secret) | 2 correcciones (1 fix de seguridad + 1 comentario en español faltante) | Sí, ahorró 4,5 h y la mayor parte fue revisión, no rehacer código |
| Backend de reportes | 3,5 h | 47 min | 0 en reportes. Nota: error de CI era de la web, no de la API | 0 | Sí, ahorró casi 3 h sin errores en reportes |
| Migrar tests a base en la nube | 4 h | 2 h | 0 errores de conexión. 6 ajustes que aparecieron al pasar a base real (desacoplar cooperativaId, carga inicial, imágenes, localidad, cercanía, normalización) | 0 | Sí, ahorró 2 h y conectó bien la base |


