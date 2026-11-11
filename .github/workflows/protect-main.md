# Proteccion de la rama main

Configurar en GitHub (repositorio > Settings > Branches > Add branch protection rule):

1. Branch name pattern: `main`
2. Marcar **Require a pull request before merging**
   - Required approvals: 1 (o 2 si el docente lo exige)
   - Dismiss stale approvals: si
3. Marcar **Require status checks to pass before merging**
   - Required checks: `ci` de cada workflow (ms-clientes, ms-restaurantes,
     ms-pedidos, ms-pagos, ms-notificaciones, gateway, frontend)
   - Require branches to be up to date: si
4. Marcar **Require conversation resolution before merging**
5. Marcar **Do not allow bypassing the above settings**
6. (Opcional) Require linear history y Restrict who can push

Con esto, un PR con pipeline en rojo no puede mergearse a `main`.
La demostracion "rojo -> verde" se hace abriendo un PR con un test roto
(falla el job `ci`), corrigiendolo y viendo el check verde.
