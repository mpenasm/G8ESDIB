# Despliegue gratuito (0 €) en Azure App Service + MongoDB Atlas

Esta guía permite desplegar **Sa Festa** en **Microsoft Azure sin consumir créditos de estudiante** usando:
* **Azure App Service (Plan F1 — Gratuito, 0 €/mes)** para la web dinámica + API REST en Node.js.
* **MongoDB Atlas (Tier M0 — Gratuito, 0 €/mes)** para la base de datos `sa_festa`.

---

## Paso 1 — Crear la base de datos gratuita en MongoDB Atlas (5 min)

1. Entra en [cloud.mongodb.com](https://cloud.mongodb.com/) y crea una cuenta gratuita.
2. Crea un cluster **M0 (Free)** en región europea (p. ej. `aws / eu-west-1` o `eu-south-2 Madrid`).
3. En **Database Access**, crea un usuario de base de datos (ej. `safesta_app`) con contraseña segura y rol *Read and write to any database*.
4. En **Network Access**, añade `0.0.0.0/0` (*Allow access from anywhere*) para que Azure App Service pueda conectarse.
5. Pulsa **Connect → Drivers → Node.js** y copia tu cadena `MONGODB_URI`.
6. Carga las colecciones, validadores `$jsonSchema`, índices y las **23 fiestas reales** desde tu PC:
   ```powershell
   cd ESDIB_SJO_G8
   npm install
   $env:MONGODB_URI="mongodb+srv://safesta_app:<PASSWORD>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority"
   npm run seed
   ```

---

## Paso 2 — Desplegar la web en Azure App Service F1 gratuito (5 min)

1. En [portal.azure.com](https://portal.azure.com/), busca **App Services** → **+ Crear** → **Aplicación web**.
2. Configura:
   * **Suscripción:** Azure for Students
   * **Grupo de recursos:** crea uno nuevo (ej. `rg-safesta-g8`)
   * **Nombre:** `sa-festa-g8` *(quedará en `https://sa-festa-g8.azurewebsites.net`)*
   * **Publicar:** Código
   * **Pila de tiempo de ejecución:** **Node 20 LTS** (o **Node 22 LTS**)
   * **Sistema operativo:** **Linux**
   * **Región:** Spain Central / West Europe / France Central
   * **Plan de precios:** **Gratis F1 (0,00 €/mes)** *(¡muy importante para no gastar crédito!)*
3. En la pestaña **Implementación (Deployment)**:
   * Habilita **GitHub Actions** → conecta tu cuenta de GitHub → selecciona `Noe234-coder/ESDIB_SJO_G8`, rama `main`.
   * *(Si no te aparece el repo por ser de `Noe234-coder`, puedes desplegarlo igualmente con `az webapp up` o conectándolo desde el menú **Centro de implementación**).*
4. Pulsa **Revisar y crear → Crear**.
5. Una vez creada la Web App, entra en **Configuración → Variables de entorno (Environment variables)** y añade:
   * `MONGODB_URI` = tu cadena de conexión de MongoDB Atlas
   * `MONGODB_DB` = `sa_festa`
   * *(Opcional)* `SCM_DO_BUILD_DURING_DEPLOYMENT` = `true`
6. Guarda los cambios (reiniciará la app) y abre:
   * `https://sa-festa-g8.azurewebsites.net/festes` → Página maestra dinámica
   * `https://sa-festa-g8.azurewebsites.net/festes/es-firo-soller` → Página detalle con mapa
   * `https://sa-festa-g8.azurewebsites.net/api/health` → Verifica `"database_mode": "mongodb"` y `"fiestas": 23`

> **Consejo para no gastar tus créditos de Azure:** revisa en **Inicio → Costos / Todos los recursos** si tienes alguna máquina virtual (VM) de otra asignatura encendida y detén/desasigna las que no uses.
