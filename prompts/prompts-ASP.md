# Prompts ASP

## Prompt utilizado

Analiza este proyecto TypeScript/Express/Prisma.

Necesito crear una suite de tests unitarios en Jest para la funcionalidad de insercion de candidatos.

La entrega debe incluir solo estos archivos:
1. backend/src/tests/tests-ASP.test.ts
2. prompts/prompts-ASP.md

Primero identifica el flujo real de creacion de candidatos: rutas, controladores, servicios, repositorios y uso de Prisma.

Luego genera tests unitarios que cubran:
- recepcion/validacion de datos del formulario
- guardado del candidato usando Prisma mockeado
- al menos un caso exitoso
- al menos un caso invalido, por ejemplo falta firstName o email
- verificar que no se use una base de datos real durante los tests

Buenas practicas:
- usar Jest con TypeScript
- usar describe/test/expect
- usar mocks con jest
- evitar tests genericos
- no modificar archivos innecesarios
- no tocar frontend
- no cambiar logica productiva salvo que sea estrictamente necesario

Ademas, crea prompts/prompts-ASP.md documentando:
- el prompt utilizado
- ajustes manuales aplicados
- criterios considerados para definir los tests

Antes de aplicar cambios, explicame brevemente que archivos vas a modificar y por que.

## Flujo real identificado

El flujo de insercion parte en `backend/src/routes/candidateRoutes.ts`, donde `POST /` recibe `req.body` y llama a `addCandidate`, re-exportado desde `backend/src/presentation/controllers/candidateController.ts`.

El controlador `addCandidateController` tambien toma `req.body`, invoca `addCandidate` desde `backend/src/application/services/candidateService.ts` y responde `201` con el candidato creado o `400` ante errores.

El servicio valida con `validateCandidateData` en `backend/src/application/validator.ts`, instancia `Candidate` y ejecuta `candidate.save()`. Si vienen `educations`, `workExperiences` o `cv`, crea instancias de `Education`, `WorkExperience` y `Resume` y llama a sus respectivos `save()`.

No hay una capa de repositorios separada. El acceso a persistencia esta dentro de los modelos de dominio, que instancian `new PrismaClient()` y usan `prisma.candidate.create`, `prisma.education.create`, `prisma.workExperience.create` y `prisma.resume.create`.

## Ajustes manuales aplicados

- Se creo `backend/src/tests/tests-ASP.test.ts` como suite unitaria Jest/TypeScript.
- Se mockeo `@prisma/client` antes de ejercitar el flujo de servicio/controlador para interceptar los `new PrismaClient()` declarados en los modelos.
- Se incluyeron mocks para `candidate`, `education`, `workExperience`, `resume` y `$connect`.
- Como el script `npm test` ejecuta Jest sin configuracion `ts-jest`, el test carga el codigo compilado en `dist` para poder ejecutarse con la configuracion actual del proyecto sin modificar `package.json`.
- No se modifico logica productiva, configuracion, frontend ni archivos no solicitados.

## Criterios considerados para definir los tests

- Usar datos de formulario concretos para evitar pruebas genericas.
- Cubrir el caso exitoso desde el controlador para comprobar recepcion de `req.body`, respuesta HTTP y persistencia mockeada.
- Cubrir validaciones invalidas antes de persistir: falta `firstName` y falta `email`.
- Verificar explicitamente que las operaciones de Prisma son funciones mock de Jest y que `$connect` no se invoca.
- Mantener la suite independiente de una base de datos real.
