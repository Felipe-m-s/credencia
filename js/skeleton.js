export function mostrarSkeleton(lista, quantidade = 3, comBarra = true) {
  const itens = Array.from({ length: quantidade }, () => {
    const li = document.createElement("li");
    li.className = "skeleton-card";
    li.setAttribute("aria-hidden", "true");

    li.innerHTML = `
      <div class="skeleton-linha skeleton-titulo"></div>
      <div class="skeleton-linha skeleton-meta"></div>
      ${comBarra ? '<div class="skeleton-linha skeleton-barra"></div>' : ""}
      <div class="skeleton-linha skeleton-botao"></div>
    `;
    return li;
  });

  lista.replaceChildren(...itens);
}