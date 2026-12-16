# Demo en directo · Exposición Encuentro 2 (Sa Festa)

Material preparado para subir la **14.ª fiesta** en directo desde cualquier ordenador durante la presentación y demostrar la actualización dinámica en MongoDB + Azure Blob Storage.

## Enlaces de la web en producción (Azure)
- **Web pública (Inicio):** https://safestademo-a7bxc5gfa3gwbqfy.austriaeast-01.azurewebsites.net/index.html
- **Catálogo de fiestas:** https://safestademo-a7bxc5gfa3gwbqfy.austriaeast-01.azurewebsites.net/Festes.html
- **Panel de gestión (CRUD):** https://safestademo-a7bxc5gfa3gwbqfy.austriaeast-01.azurewebsites.net/backend.html

---

## 1. Descargar la foto para subir en `backend.html`
- **Descarga directa:** [14_cant-sibilla-seu.jpg](https://raw.githubusercontent.com/mpenasm/G8ESDIB/main/demo-exposicion/14_cant-sibilla-seu.jpg) *(clic derecho → Guardar imagen como…)*

![Cant de la Sibil·la a la Seu](14_cant-sibilla-seu.jpg)

---

## 2. Datos para copiar y pegar en `backend.html`

**Nombre**
```text
Cant de la Sibil·la a la Seu
```

**Tipo de fiesta** *(seleccionar en el desplegable)*
```text
Tradicions religioses i culturals
```

**Localización**
```text
Palma · La Seu de Mallorca
```

**Fecha**
```text
2026-12-24
```

**Tradición**
```text
Cant tradicional de les Matines de Nadal. La Seu és un dels llocs de Mallorca on es pot escoltar. Font: Catedral de Mallorca. Foto: Joan Gené (CC BY-SA 4.0).
```

---

## 3. Qué se verá en directo al pulsar «Subir fiesta»
1. Aparece al instante en el panel `backend.html` (contador pasa de **13 → 14**) con su foto cargada desde Azure Blob Storage.
2. Al recargar `index.html`, al ser la fecha más cercana a hoy (**24 de diciembre de 2026**), salta automáticamente al **puesto #1 de «Festes destacades»** (arriba a la izquierda).
3. Al abrir `Festes.html` pasa de **13 → 14 resultados** y se puede abrir su ficha completa con el enlace a Google Maps.
