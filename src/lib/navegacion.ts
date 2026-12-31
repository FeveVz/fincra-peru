// Cuántas páginas de la web se vieron en esta visita: «Volver» solo retrocede si hay una anterior nuestra
let paginas = 0
export const contarPagina = () => { paginas++ }
export const hayPaginaAnterior = () => paginas > 1
