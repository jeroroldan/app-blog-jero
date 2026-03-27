# 🎓 Master Class: Supabase — De Cero a Arquitecto

---

## Módulo 1: La Filosofía de Supabase

### ¿Qué es realmente Supabase?

Supabase no es una base de datos. No es un ORM. No es un framework. Es una **plataforma de infraestructura de backend** que toma PostgreSQL — una de las bases de datos más robustas del mundo — y le construye encima toda una suite de servicios listos para producción.

> **Analogía Feynman:** Imaginá que PostgreSQL es el motor de un Ferrari. Durante años, ese motor existía, pero vos tenías que construir vos mismo la carrocería, el tablero, la caja de cambios, los frenos. Supabase llega y te entrega el auto completo, con GPS, aire acondicionado y llave de arranque. El motor sigue siendo el mismo Ferrari.

**BaaS vs Backend Tradicional (tu contexto Laravel):**

| Concepto      | Laravel (tradicional)                    | Supabase (BaaS)                        |
| ------------- | ---------------------------------------- | -------------------------------------- |
| API REST      | Vos la escribís (Routes, Controllers)    | **Autogenerada** desde tus tablas      |
| Autenticación | Passport, Sanctum, JWT manual            | SDK listo, con OAuth incluido          |
| Autorización  | Policies, Gates, Middlewares             | **Row Level Security** en la DB        |
| Realtime      | WebSockets, Pusher (configuración extra) | **Nativo**, sin configuración          |
| Storage       | S3, configuración manual                 | **Integrado**, con políticas de acceso |
| Serverless    | N/A (vos deployás el servidor)           | **Edge Functions** en Deno             |

**¿Por qué PostgreSQL es el corazón?**

No es una decisión arbitraria. PostgreSQL tiene features que ninguna otra DB relacional open-source tiene en la misma profundidad:

- **Row Level Security (RLS):** Seguridad a nivel de fila _dentro_ de la base de datos. No en tu API, no en tu middleware, sino en la capa más profunda posible.
- **Funciones y Triggers:** Lógica de negocio que vive en la DB.
- **Extensiones:** `pgvector` para IA, `PostGIS` para geolocalización, `pg_cron` para tareas programadas.
- **JSON nativo:** Columnas `jsonb` con indexado real.

> **La idea central de Supabase:** Si la seguridad vive en la base de datos, no importa _desde dónde_ alguien acceda a los datos (tu app móvil, tu web, una API externa) — las reglas siempre se aplican. No hay forma de "saltarse el middleware" porque no hay middleware. Hay matemática.

---

## Módulo 2: Core Features en Profundidad

---

### 2.1 — Autenticación y Autorización (RLS)

> Este es el módulo más importante. Leelo dos veces.

#### Autenticación: El "quién sos"

Supabase maneja autenticación mediante **JWT (JSON Web Tokens)**. Cuando un usuario hace login, Supabase emite un JWT firmado que contiene, entre otras cosas, el `user.id` del usuario autenticado.

```typescript
// En tu app React Native con Expo
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Login con email/password
const { data, error } = await supabase.auth.signInWithPassword({
  email: "usuario@email.com",
  password: "miPassword123",
});

// El token JWT queda guardado automáticamente en el cliente
// Cada request posterior lo incluye en el header Authorization
console.log(data.user.id); // "a1b2c3d4-..."
```

**Importante:** El `SUPABASE_ANON_KEY` NO es un secreto total — es la llave "pública" de tu proyecto. Lo que protege tus datos no es esta key, sino **RLS**. Esto confunde a muchos al principio.

---

#### Autorización: El "qué podés hacer" — Row Level Security

RLS es una feature de PostgreSQL que permite definir **políticas** que se evalúan por cada fila de cada tabla, para cada operación (SELECT, INSERT, UPDATE, DELETE).

> **Analogía con Laravel:** En Laravel, vos tendrías un `PostPolicy` con métodos `view()`, `update()`, `delete()` que reciben el `$user` y el `$post`. RLS hace exactamente lo mismo, pero en SQL, y se ejecuta **dentro de PostgreSQL** antes de que el dato salga siquiera de la base de datos.

**Activar RLS en una tabla:**

```sql
-- En el SQL Editor de Supabase
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
```

Con RLS habilitado y sin ninguna política definida, **nadie puede leer ni escribir nada**. La tabla existe pero está herméticamente cerrada.

**Crear políticas:**

```sql
-- Política 1: Cualquiera puede ver posts publicados
CREATE POLICY "Posts públicos son visibles para todos"
ON posts
FOR SELECT
USING (status = 'published');

-- Política 2: Un usuario solo puede ver SUS PROPIOS borradores
CREATE POLICY "Usuarios ven sus propios borradores"
ON posts
FOR SELECT
USING (
  auth.uid() = user_id  -- auth.uid() es la función mágica de Supabase
  AND status = 'draft'
);

-- Política 3: Solo el dueño puede actualizar su post
CREATE POLICY "Solo el autor puede editar"
ON posts
FOR UPDATE
USING (auth.uid() = user_id);
```

`auth.uid()` es una función que Supabase inyecta en PostgreSQL. Lee el JWT del request actual y devuelve el ID del usuario autenticado. Si el request es anónimo, devuelve `null`.

**Cómo se ve esto desde React Native:**

```typescript
// Este query automáticamente respeta RLS.
// Si el usuario está autenticado, verá sus posts + los publicados.
// Si es anónimo, solo verá los publicados.
const { data: posts } = await supabase.from("posts").select("*");
// No necesitás filtrar manualmente por user_id — RLS lo hace
```

> **El momento "Eureka":** En Laravel, vos escribís `->where('user_id', auth()->id())` en cada query para asegurarte de que el usuario no vea datos de otros. Con RLS, esa lógica vive en la base de datos. Si un desarrollador junior de tu equipo olvida el filtro, **no importa** — la política lo bloquea igual.

**Patrón avanzado — RLS con roles y tablas relacionadas:**

```sql
-- Tabla de perfiles con roles
-- profiles: id (uuid, FK a auth.users), role (text)

-- Política: Solo admins pueden ver todos los usuarios
CREATE POLICY "Admins ven todo"
ON profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  )
  OR id = auth.uid() -- o sos vos mismo
);
```

---

### 2.2 — Base de Datos y API Autogenerada (PostgREST)

Supabase corre **PostgREST**, un servidor que inspecciona tu esquema de PostgreSQL y genera automáticamente una API REST completa.

> **Analogía:** Es como si Laravel leyera tus Migrations y generara automáticamente todos los Controllers, Resources y Routes. Sin que vos escribas una línea de PHP.

Creás una tabla `products` → PostgREST expone automáticamente:

```
GET    /rest/v1/products          → SELECT *
GET    /rest/v1/products?id=eq.1  → SELECT WHERE id = 1
POST   /rest/v1/products          → INSERT
PATCH  /rest/v1/products?id=eq.1  → UPDATE WHERE id = 1
DELETE /rest/v1/products?id=eq.1  → DELETE WHERE id = 1
```

**En código (React Native):**

```typescript
// SELECT con filtros, joins y paginación
const { data, error } = await supabase
  .from("products")
  .select(
    `
    id,
    name,
    price,
    category:categories(name),   -- JOIN automático
    images(url)                  -- Relación 1:N
  `,
  )
  .eq("active", true)
  .gte("price", 100)
  .order("created_at", { ascending: false })
  .range(0, 9); // Paginación: registros 0 a 9

// INSERT
const { data: newProduct } = await supabase
  .from("products")
  .insert({ name: "Zapatos", price: 5000, user_id: user.id })
  .select()
  .single();

// UPDATE
await supabase.from("products").update({ price: 4500 }).eq("id", productId);

// DELETE
await supabase.from("products").delete().eq("id", productId);
```

**Database Functions (cuando la API autogenerada no alcanza):**

Para lógica de negocio compleja, podés escribir funciones PostgreSQL y llamarlas como RPC:

```sql
-- Función que calcula el total de una orden (lógica compleja en DB)
CREATE OR REPLACE FUNCTION calculate_order_total(order_id uuid)
RETURNS numeric AS $$
  SELECT SUM(p.price * oi.quantity)
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  WHERE oi.order_id = $1
$$ LANGUAGE sql SECURITY DEFINER;
```

```typescript
// Llamada desde React Native
const { data } = await supabase.rpc("calculate_order_total", {
  order_id: "abc-123",
});
```

---

### 2.3 — Realtime (Suscripciones)

Supabase usa **Logical Replication** de PostgreSQL para detectar cambios en tablas y enviarlos a los clientes conectados vía WebSockets.

> **Analogía:** Es como si PostgreSQL tuviese un sistema de notificaciones push interno. Cada vez que una fila cambia, "grita" el cambio, y Supabase lo transmite a todos los clientes suscritos.

```typescript
// Suscripción a cambios en tiempo real
useEffect(() => {
  const channel = supabase
    .channel("posts-changes")
    .on(
      "postgres_changes",
      {
        event: "*", // INSERT | UPDATE | DELETE | *
        schema: "public",
        table: "posts",
        filter: "status=eq.published", // Filtro opcional
      },
      (payload) => {
        if (payload.eventType === "INSERT") {
          setPosts((prev) => [payload.new, ...prev]);
        }
        if (payload.eventType === "DELETE") {
          setPosts((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      },
    )
    .subscribe();

  // Cleanup al desmontar el componente
  return () => {
    supabase.removeChannel(channel);
  };
}, []);
```

**⚠️ Importante:** Para que Realtime funcione con RLS, debés habilitar explícitamente la tabla para replicación en el dashboard de Supabase (`Database → Replication`). RLS se sigue aplicando — los usuarios solo reciben eventos de filas que sus políticas les permitirían ver.

---

### 2.4 — Storage (Almacenamiento de Archivos)

Storage en Supabase organiza archivos en **Buckets** (similar a S3 de AWS). Cada bucket puede ser público o privado, y tiene sus propias políticas de acceso — que también usan RLS.

```typescript
// Subir una imagen de perfil (caso típico en React Native)
import * as ImagePicker from "expo-image-picker";

const uploadAvatar = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled) {
    const file = result.assets[0];
    const fileExt = file.uri.split(".").pop();
    const fileName = `${user.id}/avatar.${fileExt}`;

    // Convertir a ArrayBuffer para Supabase
    const response = await fetch(file.uri);
    const blob = await response.blob();

    const { error } = await supabase.storage
      .from("avatars") // Nombre del bucket
      .upload(fileName, blob, {
        contentType: `image/${fileExt}`,
        upsert: true, // Sobreescribir si existe
      });

    // Obtener URL pública
    const { data } = supabase.storage.from("avatars").getPublicUrl(fileName);

    await supabase
      .from("profiles")
      .update({ avatar_url: data.publicUrl })
      .eq("id", user.id);
  }
};
```

**Políticas de Storage (en SQL):**

```sql
-- Solo el dueño puede subir a su carpeta personal
CREATE POLICY "Usuarios suben a su propia carpeta"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Todos pueden ver avatares (bucket público)
CREATE POLICY "Avatares son públicos"
ON storage.objects
FOR SELECT
USING (bucket_id = 'avatars');
```

---

### 2.5 — Edge Functions (Cuándo sí y cuándo no)

Las Edge Functions son funciones serverless que corren en **Deno** (TypeScript nativo), desplegadas globalmente en el edge de la red de Supabase.

**Usá Edge Functions cuando:**

- Necesitás lógica que no puede vivir en el cliente (procesar pagos con Stripe, enviar emails con Resend)
- Necesitás llamar a APIs de terceros con secrets que no deben exponerse en el cliente
- Necesitás webhooks (recibir eventos de Stripe, GitHub, etc.)
- Querés ejecutar código complejo antes de insertar en la DB

**NO uses Edge Functions cuando:**

- La lógica puede resolverse con una Database Function + RPC
- Solo necesitás transformar datos simples (mejor hacerlo en el cliente)
- La operación es solo un INSERT/UPDATE/SELECT — usá el SDK directamente

```typescript
// supabase/functions/send-welcome-email/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const { user_id } = await req.json();

  // Podés usar secrets de forma segura aquí
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "app@tudominio.com",
      to: "usuario@email.com",
      subject: "¡Bienvenido!",
      html: "<p>Gracias por registrarte.</p>",
    }),
  });

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
```

```typescript
// Llamada desde React Native
await supabase.functions.invoke("send-welcome-email", {
  body: { user_id: user.id },
});
```

---

## Módulo 3: Trampas y Anti-patrones

### 🚨 Error #1: Usar la `service_role` key en el cliente móvil

```typescript
// ❌ NUNCA hagas esto en React Native / Expo
const supabase = createClient(URL, SERVICE_ROLE_KEY);
// La service_role key bypasea RLS completamente.
// Si alguien la extrae de tu APK, tiene acceso total a tu DB.

// ✅ Siempre usá la anon key en el cliente
const supabase = createClient(URL, ANON_KEY);
// La seguridad la proveen las políticas RLS
```

---

### 🚨 Error #2: No habilitar RLS y confiar solo en los filtros del cliente

```typescript
// ❌ Anti-patrón: filtrar en el cliente sin RLS habilitado
const { data } = await supabase
  .from("orders")
  .select("*")
  .eq("user_id", user.id); // Esto se puede manipular desde DevTools/Postman

// ✅ Correcto: RLS habilitado + la policy filtra automáticamente
// CREATE POLICY "..." ON orders FOR SELECT USING (auth.uid() = user_id);
const { data } = await supabase.from("orders").select("*");
// RLS garantiza que solo lleguen los datos del usuario autenticado
```

---

### 🚨 Error #3: Políticas RLS recursivas (el query infinito)

```sql
-- ❌ Política que se llama a sí misma — causa loop infinito
CREATE POLICY "Ver perfiles"
ON profiles FOR SELECT
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid()) -- ← recursión!
);

-- ✅ Usar SECURITY DEFINER en una función para romper la recursión
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE POLICY "Admins ven todo"
ON profiles FOR SELECT
USING (get_my_role() = 'admin' OR id = auth.uid());
```

---

### 🚨 Error #4: N+1 queries — selects dentro de loops

```typescript
// ❌ N+1 clásico: un query por cada post
const posts = await supabase.from("posts").select("*");
for (const post of posts.data) {
  const author = await supabase // ← query por cada iteración
    .from("profiles")
    .select("name")
    .eq("id", post.user_id)
    .single();
}

// ✅ Un solo query con join
const { data } = await supabase.from("posts").select(`
    *,
    author:profiles(name, avatar_url)
  `);
```

---

### 🚨 Error #5: Realtime sin cleanup — memory leaks en React Native

```typescript
// ❌ Suscripción que nunca se cancela
useEffect(() => {
  supabase.channel('posts').on(...).subscribe()
  // Sin return de cleanup → leak de memoria y conexiones duplicadas
}, [])

// ✅ Siempre limpiar la suscripción
useEffect(() => {
  const channel = supabase.channel('posts').on(...).subscribe()
  return () => { supabase.removeChannel(channel) }
}, [])
```

---

### 🚨 Error #6: Edge Functions para todo

```typescript
// ❌ Edge Function para algo que el SDK ya resuelve
// function get-user-posts → solo hace SELECT * FROM posts WHERE user_id = ?

// ✅ Usá el SDK directamente
const { data } = await supabase.from("posts").select("*");
// RLS se encarga del filtro por user_id
```

---

### 🚨 Error #7: No indexar columnas usadas en políticas RLS

```sql
-- Si tus políticas filtran por user_id frecuentemente y la tabla tiene
-- millones de filas, sin índice cada query hace un full table scan

-- ✅ Siempre indexar columnas de RLS
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
```

---

## Módulo 4: Plan de Acción — Tu Primer Proyecto

### Proyecto sugerido: App de Notas con autenticación y Realtime

Ideal para consolidar todos los conceptos: auth, RLS, CRUD, Realtime y Storage.

---

**Semana 1 — Fundamentos**

```bash
# 1. Crear proyecto en supabase.com (plan free)

# 2. Inicializar proyecto Expo
npx create-expo-app my-notes-app --template blank-typescript
cd my-notes-app

# 3. Instalar dependencias
npx expo install @supabase/supabase-js
npx expo install @react-native-async-storage/async-storage
npx expo install expo-secure-store
```

```typescript
// lib/supabase.ts
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
```

---

**Semana 1 — Schema y RLS**

```sql
-- En el SQL Editor de Supabase

-- 1. Tabla de notas
CREATE TABLE notes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text,
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Habilitar RLS
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- 3. Índice para performance
CREATE INDEX idx_notes_user_id ON notes(user_id);

-- 4. Políticas
CREATE POLICY "Usuarios ven sus notas"
ON notes FOR SELECT
USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Usuarios crean sus notas"
ON notes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios editan sus notas"
ON notes FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios eliminan sus notas"
ON notes FOR DELETE
USING (auth.uid() = user_id);

-- 5. Trigger para updated_at automático
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notes_updated_at
BEFORE UPDATE ON notes
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

**Semana 2 — Autenticación completa**

```typescript
// hooks/useAuth.ts
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import type { User } from "@supabase/supabase-js";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listener de cambios de sesión
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = (email: string, password: string) =>
    supabase.auth.signUp({ email, password });

  const signIn = (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password });

  const signOut = () => supabase.auth.signOut();

  return { user, loading, signUp, signIn, signOut };
}
```

---

**Semana 2 — CRUD de notas con Realtime**

```typescript
// hooks/useNotes.ts
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

type Note = {
  id: string;
  title: string;
  content: string;
  is_public: boolean;
  created_at: string;
};

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  // Carga inicial
  useEffect(() => {
    const fetchNotes = async () => {
      const { data } = await supabase
        .from("notes")
        .select("*")
        .order("created_at", { ascending: false });

      setNotes(data ?? []);
      setLoading(false);
    };

    fetchNotes();

    // Suscripción Realtime
    const channel = supabase
      .channel("notes-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notes",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setNotes((prev) => [payload.new as Note, ...prev]);
          }
          if (payload.eventType === "UPDATE") {
            setNotes((prev) =>
              prev.map((n) =>
                n.id === payload.new.id ? (payload.new as Note) : n,
              ),
            );
          }
          if (payload.eventType === "DELETE") {
            setNotes((prev) => prev.filter((n) => n.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const createNote = async (title: string, content: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return supabase
      .from("notes")
      .insert({ title, content, user_id: user!.id })
      .select()
      .single();
  };

  const updateNote = (id: string, updates: Partial<Note>) =>
    supabase.from("notes").update(updates).eq("id", id);

  const deleteNote = (id: string) =>
    supabase.from("notes").delete().eq("id", id);

  return { notes, loading, createNote, updateNote, deleteNote };
}
```

---

**Semana 3 — Storage para imágenes adjuntas**

```sql
-- Crear bucket desde dashboard o SQL
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-images', 'note-images', false);

-- Política: solo el dueño puede subir y ver sus imágenes
CREATE POLICY "Dueño gestiona sus imágenes"
ON storage.objects
FOR ALL
USING (
  bucket_id = 'note-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'note-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

---

**Checklist de proyecto terminado:**

```
✅ Semana 1
  □ Proyecto Supabase creado
  □ Expo app inicializada con supabase-js
  □ Schema SQL creado (tabla notes)
  □ RLS habilitado con todas las políticas
  □ Índices creados

✅ Semana 2
  □ useAuth hook funcionando (login, registro, logout)
  □ useNotes hook con CRUD completo
  □ Realtime suscripción activa con cleanup
  □ Navegación entre pantallas (Auth → Home → Detail)

✅ Semana 3
  □ Storage bucket configurado con políticas
  □ Upload y visualización de imágenes en notas
  □ (Bonus) Edge Function para notificación por email al crear nota

✅ Producción
  □ Variables de entorno en .env (nunca commitear)
  □ RLS testeado manualmente con distintos usuarios
  □ Índices verificados con EXPLAIN ANALYZE
  □ Realtime cleanup verificado (sin memory leaks)
```

---

> **Reflexión final:** La diferencia entre un desarrollador que "usa Supabase" y uno que lo domina es entender que **RLS no es una feature de Supabase — es una feature de PostgreSQL que Supabase expone**. Cuando internalizás eso, dejás de pensar en "cómo protejo mi API" y empezás a pensar en "cómo diseño mis datos para que se protejan solos". Ese es el cambio de paradigma que hace que Supabase sea transformador.
