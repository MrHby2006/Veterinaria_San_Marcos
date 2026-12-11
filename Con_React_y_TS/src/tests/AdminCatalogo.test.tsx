// @vitest-environment jsdom

import { test, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import Admin_crear_servicio from "../components/pages/Admin_crear_servicio";
import Admin_crear_medicamento from "../components/pages/Admin_crear_medicamento";
import Admin_categorias from "../components/pages/Admin_categorias";
import DetalleMedicamento from "../components/pages/DetalleMedicamento";

// Pruebas de la escalabilidad del catálogo: crear servicios y medicamentos,
// desactivarlos, reponer stock y agregar categorías y especies.
// fetch se simula: mira la dirección y el método y devuelve lo que respondería el backend.

const respuestaFalsa = (datos: unknown, status = 200) => new Response(JSON.stringify(datos), { status: status });

const servicios = [
  { id: 1, nombre: "Consulta general", categoria: "Consultas", descripcion: "Revisión", precio: 15000, imagen: "/img/Servicios/consulta.jpg", activo: true },
  { id: 2, nombre: "Microchip", categoria: "Otros", descripcion: "Chip", precio: 20000, imagen: "/img/Servicios/microchip.jpg", activo: false },
];

const medicamentos = [
  { id: 1, nombreComercial: "Bravecto", principioActivo: "Fluralaner", presentacion: "1 comp.", categoria: "Antiparasitarios", precioUnitario: 30000, stockActual: 5, imagen: "/img/Medicamentos/Bravecto.jpg", especies: [{ id: 1, nombre: "Perro" }], activo: true },
];

const categorias = [
  { id: 1, nombre: "Consultas", tipo: "Servicio" },
  { id: 6, nombre: "Otros", tipo: "Servicio" },
  { id: 8, nombre: "Antiparasitarios", tipo: "Medicamento" },
];

const especies = [
  { id: 1, nombre: "Perro" },
  { id: 2, nombre: "Gato" },
];

// Guarda cada petición que hace la página, para revisar qué se mandó al backend
let peticiones: { url: string; metodo: string; cuerpo: string }[] = [];

// Respuestas del backend simulado según la dirección
const backendFalso = (url: string, metodo: string, cuerpo: string) => {
  if (metodo === "GET" && url.includes("/api/servicios")) return respuestaFalsa(servicios);
  if (metodo === "GET" && url.includes("/api/medicamentos/9")) return respuestaFalsa({ ...medicamentos[0], id: 9, activo: false });
  if (metodo === "GET" && url.includes("/api/medicamentos")) return respuestaFalsa(medicamentos);
  if (metodo === "GET" && url.includes("/api/categorias?tipo=Servicio")) return respuestaFalsa(categorias.filter((c) => c.tipo === "Servicio"));
  if (metodo === "GET" && url.includes("/api/categorias?tipo=Medicamento")) return respuestaFalsa(categorias.filter((c) => c.tipo === "Medicamento"));
  if (metodo === "GET" && url.includes("/api/categorias")) return respuestaFalsa(categorias);
  if (metodo === "GET" && url.includes("/api/especies")) return respuestaFalsa(especies);

  // POST: el backend devuelve lo creado con un id nuevo
  if (metodo === "POST" && url.includes("/api/servicios")) return respuestaFalsa({ ...JSON.parse(cuerpo), id: 50, activo: true }, 201);
  if (metodo === "POST" && url.includes("/api/medicamentos")) return respuestaFalsa({ ...JSON.parse(cuerpo), id: 60, activo: true, especies: [] }, 201);
  if (metodo === "POST" && url.includes("/api/categorias")) return respuestaFalsa({ ...JSON.parse(cuerpo), id: 70 }, 201);
  if (metodo === "POST" && url.includes("/api/especies")) return respuestaFalsa({ ...JSON.parse(cuerpo), id: 80 }, 201);

  // PUT
  if (metodo === "PUT" && url.includes("/api/servicios/1/activo?activo=false")) return respuestaFalsa({ ...servicios[0], activo: false });
  if (metodo === "PUT" && url.includes("/api/medicamentos/1/reponer?cantidad=20")) return respuestaFalsa({ ...medicamentos[0], stockActual: 25 });
  return respuestaFalsa({ message: "No esperado: " + metodo + " " + url }, 500);
};

let alerta: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  peticiones = [];
  localStorage.setItem("usuario", JSON.stringify({ id: 1, nombre: "Admin", correo: "admin@sanmarcos.cl", rol: "Administrador" }));
  alerta = vi.spyOn(window, "alert").mockImplementation(() => {});
  vi.spyOn(window, "confirm").mockImplementation(() => true);
  vi.spyOn(globalThis, "fetch").mockImplementation(async (entrada, opciones) => {
    const url = String(entrada);
    const metodo = opciones?.method ?? "GET";
    const cuerpo = String(opciones?.body ?? "");
    peticiones.push({ url: url, metodo: metodo, cuerpo: cuerpo });
    return backendFalso(url, metodo, cuerpo);
  });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

const mostrar = (pagina: React.ReactNode) => {
  render(<MemoryRouter>{pagina}</MemoryRouter>);
};

// ---------- Servicios ----------

test("Admin servicios muestra los activos y desactivados, y las categorías vienen del backend", async () => {
  mostrar(<Admin_crear_servicio />);

  await screen.findByText("Consulta general");
  expect(screen.getByText("Microchip")).not.toBe(null);
  expect(screen.getByText("Desactivado")).not.toBe(null);
  expect(await screen.findByRole("option", { name: "Otros" })).not.toBe(null);
  // Pide también los desactivados
  expect(peticiones[0].url).toContain("incluirInactivos=true");
});

test("crea un servicio nuevo con los datos del formulario", async () => {
  mostrar(<Admin_crear_servicio />);
  await screen.findByRole("option", { name: "Otros" });

  fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "  Limpieza dental " } });
  fireEvent.change(screen.getByLabelText("Descripción"), { target: { value: "Limpieza del sarro" } });
  fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Otros" } });
  fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "30000" } });
  fireEvent.click(screen.getByRole("button", { name: "Agregar servicio" }));

  await screen.findByText("Limpieza dental");
  const post = peticiones.find((p) => p.metodo === "POST");
  expect(post?.url).toContain("/api/servicios?idUsuario=1");
  expect(JSON.parse(String(post?.cuerpo))).toEqual({
    nombre: "Limpieza dental", descripcion: "Limpieza del sarro", categoria: "Otros", precio: 30000, imagen: "/img/Servicios/consulta.jpg",
  });
  expect(alerta).toHaveBeenCalledWith("Servicio creado");
});

test("no deja crear un servicio con precio con decimales ni sin categoría", async () => {
  mostrar(<Admin_crear_servicio />);
  await screen.findByText("Consulta general");

  fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Limpieza dental" } });
  fireEvent.change(screen.getByLabelText("Descripción"), { target: { value: "Limpieza" } });
  fireEvent.click(screen.getByRole("button", { name: "Agregar servicio" }));
  expect(alerta).toHaveBeenCalledWith("Debe elegir una categoría");

  fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Otros" } });
  fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "1500.5" } });
  fireEvent.click(screen.getByRole("button", { name: "Agregar servicio" }));
  expect(alerta).toHaveBeenCalledWith("El precio debe ser un número entero, sin decimales");

  // No se mandó ningún POST
  expect(peticiones.find((p) => p.metodo === "POST")).toBe(undefined);
});

test("desactivar un servicio cambia su estado en la tabla", async () => {
  mostrar(<Admin_crear_servicio />);
  await screen.findByText("Consulta general");

  // El primer botón Desactivar es el de Consulta general (Microchip ya está desactivado)
  fireEvent.click(screen.getByRole("button", { name: "Desactivar" }));

  await waitFor(() => expect(screen.getAllByText("Desactivado").length).toBe(2));
  expect(peticiones.find((p) => p.metodo === "PUT")?.url).toContain("/api/servicios/1/activo?activo=false&idUsuario=1");
});

// ---------- Medicamentos ----------

test("no deja crear un medicamento sin marcar especies", async () => {
  mostrar(<Admin_crear_medicamento />);
  await screen.findByRole("option", { name: "Antiparasitarios" });

  fireEvent.change(screen.getByLabelText("Nombre comercial"), { target: { value: "Simparica" } });
  fireEvent.change(screen.getByLabelText("Principio activo"), { target: { value: "Sarolaner" } });
  fireEvent.change(screen.getByLabelText("Presentación"), { target: { value: "Caja 3 comp." } });
  fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Antiparasitarios" } });
  fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "32000" } });
  fireEvent.change(screen.getByLabelText("Stock inicial"), { target: { value: "10" } });
  fireEvent.click(screen.getByRole("button", { name: "Agregar medicamento" }));

  expect(alerta).toHaveBeenCalledWith("Debe marcar al menos una especie");
  expect(peticiones.find((p) => p.metodo === "POST")).toBe(undefined);
});

test("crea un medicamento con las especies marcadas", async () => {
  mostrar(<Admin_crear_medicamento />);
  await screen.findByLabelText("Gato");
  await screen.findByRole("option", { name: "Antiparasitarios" });

  fireEvent.change(screen.getByLabelText("Nombre comercial"), { target: { value: "Simparica" } });
  fireEvent.change(screen.getByLabelText("Principio activo"), { target: { value: "Sarolaner" } });
  fireEvent.change(screen.getByLabelText("Presentación"), { target: { value: "Caja 3 comp." } });
  fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Antiparasitarios" } });
  fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "32000" } });
  fireEvent.change(screen.getByLabelText("Stock inicial"), { target: { value: "10" } });
  // Marca Perro y Gato, y después desmarca Perro
  fireEvent.click(screen.getByLabelText("Perro"));
  fireEvent.click(screen.getByLabelText("Gato"));
  fireEvent.click(screen.getByLabelText("Perro"));
  fireEvent.click(screen.getByRole("button", { name: "Agregar medicamento" }));

  await waitFor(() => expect(alerta).toHaveBeenCalledWith("Medicamento creado"));
  const post = peticiones.find((p) => p.metodo === "POST");
  const cuerpo = JSON.parse(String(post?.cuerpo));
  expect(cuerpo.idEspecies).toEqual([2]);
  expect(cuerpo.precioUnitario).toBe(32000);
  expect(cuerpo.stockActual).toBe(10);
});

test("reponer stock suma las unidades y actualiza la tabla", async () => {
  mostrar(<Admin_crear_medicamento />);
  await screen.findByText("Bravecto");

  fireEvent.change(screen.getByLabelText("Medicamento"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Unidades que llegaron"), { target: { value: "20" } });
  fireEvent.click(screen.getByRole("button", { name: "Reponer" }));

  await waitFor(() => expect(alerta).toHaveBeenCalledWith("Stock repuesto. Bravecto ahora tiene 25 unidades"));
  expect(screen.getByRole("cell", { name: "25" })).not.toBe(null);
});

test("no deja reponer 0 unidades", async () => {
  mostrar(<Admin_crear_medicamento />);
  await screen.findByText("Bravecto");

  fireEvent.change(screen.getByLabelText("Medicamento"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Unidades que llegaron"), { target: { value: "0" } });
  fireEvent.click(screen.getByRole("button", { name: "Reponer" }));

  expect(alerta).toHaveBeenCalledWith("La cantidad debe ser un número entero mayor a 0");
  expect(peticiones.find((p) => p.metodo === "PUT")).toBe(undefined);
});

// ---------- Categorías y especies ----------

test("agrega una categoría de servicios y una especie", async () => {
  mostrar(<Admin_categorias />);
  await screen.findByText("Antiparasitarios");

  fireEvent.change(screen.getByLabelText("Nombre de la categoría"), { target: { value: "Odontología" } });
  fireEvent.click(screen.getByRole("button", { name: "Agregar categoría" }));
  await screen.findByText("Odontología");

  fireEvent.change(screen.getByLabelText("Nombre de la especie"), { target: { value: "Hurón" } });
  fireEvent.click(screen.getByRole("button", { name: "Agregar especie" }));
  await screen.findByText("Hurón");

  const posts = peticiones.filter((p) => p.metodo === "POST");
  expect(JSON.parse(posts[0].cuerpo)).toEqual({ nombre: "Odontología", tipo: "Servicio" });
  expect(posts[1].url).toContain("/api/especies?idUsuario=1");
});

test("no deja agregar una categoría vacía", async () => {
  mostrar(<Admin_categorias />);
  await screen.findByText("Antiparasitarios");

  fireEvent.click(screen.getByRole("button", { name: "Agregar categoría" }));
  expect(alerta).toHaveBeenCalledWith("Debe ingresar el nombre de la categoría");
});

// ---------- Permisos y tienda ----------

test("un cliente no puede ver las páginas nuevas del admin", () => {
  localStorage.setItem("usuario", JSON.stringify({ id: 5, nombre: "Cliente", correo: "c@c.cl", rol: "Cliente" }));
  mostrar(<Admin_categorias />);
  expect(screen.getByText(/Solo el administrador puede ver esta página/)).not.toBe(null);
  cleanup();
  mostrar(<Admin_crear_medicamento />);
  expect(screen.getByText(/Solo el administrador puede ver esta página/)).not.toBe(null);
});

test("un medicamento desactivado se ve pero no se puede añadir al carrito", async () => {
  render(
    <MemoryRouter initialEntries = {["/medicamento/9"]}>
      <Routes>
        <Route path = "/medicamento/:id" element = {<DetalleMedicamento />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText("Este medicamento ya no está disponible")).not.toBe(null);
  expect(screen.queryByRole("button", { name: /carrito/i })).toBe(null);
});
