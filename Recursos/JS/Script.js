"use strict";

// Este archivo controla las acciones que dependen de la página actual.
// Los datos editables del catálogo están en contenido.js.

function obtenerImagen(id) {
  return productos[id].imagen;
}

function obtenerReferenciaPrincipal(id) {
  return equivalencias[id] || id;
}

function obtenerColeccionDeProducto(id) {
  return Object.keys(grupos).find(function (nombre) {
    return grupos[nombre].includes(id);
  });
}

// Catálogo de una colección
const catalogo = document.getElementById("catalog-products");

if (catalogo) {
  const parametros = new URLSearchParams(location.search);
  const nombreColeccion = parametros.get("coleccion");
  const coleccion = Object.hasOwn(colecciones, nombreColeccion)
    ? colecciones[nombreColeccion]
    : null;

  if (coleccion) {
    const destacado = {
      gruta: 1,
      cafe: 8,
      amor: 14
    }[nombreColeccion];

    document.title = coleccion.nombre + " | OR DORÉ";
    document.getElementById("catalog-title").textContent = coleccion.nombre;
    document.getElementById("catalog-description").textContent =
      coleccion.descripcion;

    const introduccion = document.createElement("div");
    introduccion.className = "collection-intro";

    const encabezado = document.querySelector(".page-heading");
    encabezado.before(introduccion);
    introduccion.append(encabezado);

    const vistaDestacada = document.createElement("a");
    vistaDestacada.href =
      "producto.html?id=" + destacado;
    vistaDestacada.className = "collection-preview";
    vistaDestacada.innerHTML =
      '<img src="' +
      obtenerImagen(destacado) +
      '" alt="' +
      productos[destacado].nombre +
      '"><span>Descubrir ' +
      productos[destacado].nombre +
      " ↗</span>";
    introduccion.append(vistaDestacada);

    const tituloLista = document.createElement("h2");
    tituloLista.className = "catalog-label";
    tituloLista.textContent = "Más piezas de la colección";
    tituloLista.hidden = grupos[nombreColeccion].length < 2;
    catalogo.before(tituloLista);

    grupos[nombreColeccion]
      .filter(function (id) {
        return id !== destacado;
      })
      .forEach(function (id) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "product-card";
        tarjeta.innerHTML =
          '<a href="producto.html?id=' +
          id +
          '" class="product-link">' +
          '<img class="catalog-image" src="' +
          obtenerImagen(id) +
          '" alt="' +
          coleccion.nombre +
          ", pieza " +
          id +
          '" loading="lazy">' +
          '<div class="card-caption"><div>' +
          '<span class="eyebrow">OR DORÉ / ' +
          String(id).padStart(2, "0") +
          "</span>" +
          "<h2>" +
          productos[id].nombre +
          "</h2>" +
          "<p>Ver producto ↗</p>" +
          "</div></div></a>";

        catalogo.appendChild(tarjeta);
      });
  }
}

// Menú principal
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.getElementById("navigation");
const aboutMenu = document.querySelector(".about-menu");

function closeNavigation() {
  if (navigation) {
    navigation.classList.remove("open");
  }

  if (menuButton) {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "Menú ☰";
  }

  if (aboutMenu) {
    aboutMenu.open = false;
  }
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", function () {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "Cerrar ×" : "Menú ☰";

    if (!isOpen && aboutMenu) {
      aboutMenu.open = false;
    }
  });
}

if (navigation) {
  navigation.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNavigation);
  });
}

if (aboutMenu) {
  document.addEventListener("click", function (event) {
    if (!aboutMenu.contains(event.target)) {
      aboutMenu.open = false;
    }
  });
}

document.addEventListener("keydown", function (event) {
  if (event.key !== "Escape") {
    return;
  }

  if (aboutMenu && aboutMenu.open) {
    aboutMenu.open = false;
    aboutMenu.querySelector("summary").focus();
  } else if (navigation && navigation.classList.contains("open")) {
    closeNavigation();
    menuButton.focus();
  }
});

function isOutsideMenu(target) {
  if (!navigation || !menuButton) {
    return false;
  }

  return !navigation.contains(target) && !menuButton.contains(target);
}

document.addEventListener("click", function (event) {
  if (isOutsideMenu(event.target)) {
    closeNavigation();
  }
});

document.addEventListener("focusin", function (event) {
  if (isOutsideMenu(event.target)) {
    closeNavigation();
  }
});

// Ficha de producto y pedido por WhatsApp
const productDetail = document.getElementById("product-detail");

if (productDetail) {
  const parametroId = new URLSearchParams(location.search).get("id");
  const idSolicitado = obtenerReferenciaPrincipal(Number(parametroId));

  if (Number.isInteger(idSolicitado) && idSolicitado >= 1 && idSolicitado <= 18) {
    const nombreColeccion = obtenerColeccionDeProducto(idSolicitado);
    const tituloColeccion = colecciones[nombreColeccion].nombre;
    const producto = productos[idSolicitado];
    const referencia = "OD-" + String(idSolicitado).padStart(2, "0");
    const mensaje =
      "Hola, Or Doré. Me interesa " +
      producto.nombre +
      " (" +
      referencia +
      "), de la colección " +
      tituloColeccion +
      ". ¿Me confirman su aroma, precio y disponibilidad?";
    const enlaceWhatsApp =
      "https://wa.me/573143850760?text=" + encodeURIComponent(mensaje);

    document.title = producto.nombre + " | Or Doré";
    productDetail.innerHTML =
      '<a class="back-link" href="catalogo.html?coleccion=' +
      nombreColeccion +
      '">← ' +
      tituloColeccion +
      "</a>" +
      '<div class="company-row ficha">' +
      '<img class="catalog-image" src="' +
      obtenerImagen(idSolicitado) +
      '" alt="' +
      producto.nombre +
      '">' +
      "<div>" +
      '<span class="eyebrow">' +
      tituloColeccion +
      " · " +
      referencia +
      "</span>" +
      "<h1>" +
      producto.nombre +
      "</h1>" +
      "<p>" +
      producto.descripcion +
      "</p>" +
      "<dl>" +
      "<dt>Aroma</dt>" +
      "<dd>" +
      producto.aroma +
      "</dd>" +
      "<dt>Referencia</dt>" +
      "<dd>" +
      referencia +
      "</dd>" +
      "</dl>" +
      '<a class="button" href="' +
      enlaceWhatsApp +
      '" target="_blank" rel="noopener">Pedir por WhatsApp ↗</a>' +
      '<div class="photo-actions">' +
      '<button type="button" hidden id="share-photo">Compartir foto del producto</button>' +
      '<a download="' +
      referencia +
      '.jpg" href="' +
      obtenerImagen(idSolicitado) +
      '">Descargar foto para el pedido ↓</a>' +
      "</div>" +
      '<p class="note" id="share-status" role="status">El chat se abre con la referencia. Para adjuntar la imagen, usa la foto de esta ficha.</p>' +
      "</div></div>";

    const shareButton = document.getElementById("share-photo");

    if (navigator.canShare && navigator.share) {
      fetch(obtenerImagen(idSolicitado))
        .then(function (response) {
          if (!response.ok) {
            throw new Error("No se pudo descargar la imagen");
          }
          return response.blob();
        })
        .then(function (blob) {
          const archivo = new File([blob], referencia + ".jpg", {
            type: "image/jpeg"
          });

          if (!navigator.canShare({ files: [archivo] })) {
            return;
          }

          shareButton.hidden = false;
          shareButton.onclick = async function () {
            try {
              await navigator.share({
                files: [archivo],
                text: mensaje,
                title: producto.nombre
              });
            } catch (error) {
              if (error.name !== "AbortError") {
                document.getElementById("share-status").textContent =
                  "Descarga la foto y adjúntala en el chat.";
              }
            }
          };
        })
        .catch(function () {});
    }
  } else {
    productDetail.innerHTML =
      "<h1>Producto no encontrado</h1>" +
      '<a href="colecciones.html">Volver a las colecciones</a>';
  }
}

// Menús desplegables dentro de la navegación
const allDropdowns = document.querySelectorAll("nav details");

allDropdowns.forEach(function (dropdown) {
  dropdown.addEventListener("toggle", function () {
    if (!dropdown.open) {
      return;
    }

    allDropdowns.forEach(function (otherDropdown) {
      if (otherDropdown !== dropdown) {
        otherDropdown.open = false;
      }
    });
  });
});

document.addEventListener("click", function (event) {
  allDropdowns.forEach(function (dropdown) {
    if (!dropdown.contains(event.target)) {
      dropdown.open = false;
    }
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key !== "Escape") {
    return;
  }

  allDropdowns.forEach(function (dropdown) {
    if (dropdown.open) {
      dropdown.open = false;
      if (menuButton) {
        menuButton.focus();
      }
    }
  });
});

// Aparición de elementos al desplazarse
if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const entrada = new IntersectionObserver(function (elementos) {
    elementos.forEach(function (elemento) {
      if (elemento.isIntersecting) {
        elemento.target.classList.add("en-vista");
        entrada.unobserve(elemento.target);
      }
    });
  }, {
    threshold: 0.12
  });

  document.querySelectorAll(".gallery figure").forEach(function (elemento) {
    entrada.observe(elemento);
  });
}

// Visor de la galería
const galleryItems = Array.from(
  document.querySelectorAll(".curated figure")
);

if (galleryItems.length) {
  const viewer = document.getElementById("gallery-viewer");
  let selected = 0;
  let visible = galleryItems;

  function showPhoto(index) {
    selected = (index + visible.length) % visible.length;
    const item = visible[selected];
    const image = item.querySelector("img");
    const viewerImage = document.getElementById("viewer-image");

    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    document.getElementById("viewer-name").textContent =
      item.querySelector("figcaption span").textContent;
    document.getElementById("viewer-product").href =
      "producto.html?id=" +
      obtenerReferenciaPrincipal(Number(item.dataset.product));

    const disableNavigation = visible.length < 2;
    document.getElementById("viewer-prev").disabled = disableNavigation;
    document.getElementById("viewer-next").disabled = disableNavigation;
  }

  function updateGalleryCount() {
    document.getElementById("gallery-count").textContent =
      visible.length + " piezas para descubrir";
  }

  updateGalleryCount();

  document
    .querySelectorAll("[data-gallery-filter]")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        document
          .querySelectorAll("[data-gallery-filter]")
          .forEach(function (filterButton) {
            filterButton.setAttribute(
              "aria-pressed",
              String(filterButton === button)
            );
          });

        galleryItems.forEach(function (item) {
          item.hidden =
            button.dataset.galleryFilter !== "all" &&
            item.dataset.category !== button.dataset.galleryFilter;
        });

        document
          .querySelectorAll("[data-gallery-chapter]")
          .forEach(function (chapter) {
            chapter.hidden =
              button.dataset.galleryFilter !== "all" &&
              chapter.dataset.galleryChapter !== button.dataset.galleryFilter;
          });

        visible = galleryItems.filter(function (item) {
          return !item.hidden;
        });
        updateGalleryCount();
      });
    });

  galleryItems.forEach(function (item) {
    item.querySelector("button").addEventListener("click", function () {
      showPhoto(visible.indexOf(item));
      viewer.showModal();
      document.body.classList.add("gallery-modal-open");
    });
  });

  document.getElementById("viewer-close").onclick = function () {
    viewer.close();
  };
  document.getElementById("viewer-prev").onclick = function () {
    showPhoto(selected - 1);
  };
  document.getElementById("viewer-next").onclick = function () {
    showPhoto(selected + 1);
  };

  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(selected - 1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(selected + 1);
    }
  });

  viewer.addEventListener("close", function () {
    document.body.classList.remove("gallery-modal-open");
  });
}

// Vistas y recomendaciones de la ficha
if (productDetail && productDetail.querySelector(".ficha")) {
  const parametroId = new URLSearchParams(location.search).get("id");
  const id = obtenerReferenciaPrincipal(Number(parametroId));
  const imagenPrincipal = productDetail.querySelector(".ficha > img");
  const contenedorVisual = document.createElement("div");

  contenedorVisual.className = "product-visual";
  imagenPrincipal.before(contenedorVisual);
  contenedorVisual.append(imagenPrincipal);

  if (ambiencePhotos[id]) {
    const vistas = document.createElement("div");
    vistas.className = "product-views";
    vistas.setAttribute("role", "group");
    vistas.setAttribute("aria-label", "Vista del producto");

    [
      ["La pieza", obtenerImagen(id)],
      ["En un ambiente", ambiencePhotos[id]]
    ].forEach(function (vista, index) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = vista[0];
      button.setAttribute("aria-pressed", String(index === 0));

      button.addEventListener("click", function () {
        imagenPrincipal.src = vista[1];
        imagenPrincipal.alt =
          productos[id].nombre + (index ? " en ambiente" : "");
        imagenPrincipal.classList.toggle("ambient-view", index === 1);

        vistas.querySelectorAll("button").forEach(function (vistaButton) {
          vistaButton.setAttribute(
            "aria-pressed",
            String(vistaButton === button)
          );
        });
      });

      vistas.append(button);
    });

    contenedorVisual.append(vistas);
  }

  const nombreColeccion = obtenerColeccionDeProducto(id);
  const recomendaciones = grupos[nombreColeccion]
    .filter(function (numero) {
      return numero !== id;
    })
    .slice(0, 2);

  if (!recomendaciones.length) {
    recomendaciones.push(1, 14);
  }

  const relacionadas = document.createElement("section");
  relacionadas.className = "related-pieces";
  relacionadas.innerHTML =
    '<span class="eyebrow">SIGUE EXPLORANDO</span>' +
    "<h2>Otros detalles para descubrir.</h2>" +
    '<div class="related-grid">' +
    recomendaciones
      .map(function (numero) {
        return (
          '<a href="producto.html?id=' +
          numero +
          '"><img loading="lazy" src="' +
          obtenerImagen(numero) +
          '" alt="' +
          productos[numero].nombre +
          '"><span>' +
          productos[numero].nombre +
          " ↗</span></a>"
        );
      })
      .join("") +
    "</div>";

  productDetail.append(relacionadas);
}
