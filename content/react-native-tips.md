---
title: "Tips para Performance en React Native"
date: "2025-03-05"
author: "Juan Pérez"
description: "Optimiza tus listas y renderizados para una experiencia de usuario fluida."
tags: ["performance", "flash-list", "optimization"]
---

# Performance es clave

Cuando construimos aplicaciones móviles, la fluidez es lo que diferencia una app mediocre de una excelente.

## Shopify Flash-List

En lugar de `FlatList`, usa `@shopify/flash-list`. Es significativamente más rápida porque recicla los componentes de celda en lugar de destruirlos.

## Evita renderizados innecesarios

Usa `memo()` y `useCallback()` sabiamente.

> "La optimización prematura es la raíz de todos los males, pero ignorar la performance desde el inicio es peor."
