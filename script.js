document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav__link');
  const toTop = document.getElementById('to-top');
  const sections = document.querySelectorAll('section[id]');

  /* ========== MENÚ MÓVIL ========== */
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navMenu.classList.toggle('open');
  });
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });

  /* ========== SCROLL: header, botón subir, enlace activo ========== */
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 50);
    toTop.classList.toggle('show', y > 400);

    let current = '';
    sections.forEach(sec => { if (y >= sec.offsetTop - 120) current = sec.id; });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', onScroll);
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ========== ANIMACIONES AL HACER SCROLL ========== */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* Barras de habilidades */
  const skillObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.skill__fill');
        fill.style.width = fill.dataset.width + '%';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.skill').forEach(el => skillObserver.observe(el));

  /* Contadores animados */
  const countObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.count;
      const start = performance.now();
      const step = now => {
        const p = Math.min((now - start) / 1500, 1);
        el.textContent = Math.floor(p * target);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

  /* ========== INTERACCIÓN 1: EFECTO DE ESCRITURA ========== */
  const typedEl = document.getElementById('typed');
  const phrases = ['diseño gráfico.', 'animación.', 'edición de videos.', 'crear ideas visuales.'];
  let pi = 0, ci = 0, deleting = false;

  const type = () => {
    const word = phrases[pi];
    typedEl.textContent = word.substring(0, ci);

    if (!deleting && ci < word.length) { ci++; setTimeout(type, 90); }
    else if (!deleting) { deleting = true; setTimeout(type, 1400); }
    else if (ci > 0) { ci--; setTimeout(type, 45); }
    else { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(type, 400); }
  };
  type();

  /* ========== INTERACCIÓN 2: FILTRO DEL PORTAFOLIO ========== */
  const filterBtns = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const show = filter === 'todos' || card.dataset.category === filter;
        card.classList.toggle('hide', !show);
        if (show) {
          card.classList.remove('fade-in');
          void card.offsetWidth; // reinicia la animación
          card.classList.add('fade-in');
        }
      });
    });
  });

  /* ========== ABRIR / CERRAR VENTANAS (MODALES) ========== */
  // Abre o cierra un modal y bloquea el scroll de la página mientras haya alguno abierto
  const setModal = (el, open) => {
    el.classList.toggle('open', open);
    el.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = document.querySelector('.modal.open') ? 'hidden' : '';
  };

  /* ========== INTERACCIÓN 3: VENTANA MODAL DE PROYECTO ========== */
  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modal-img');
  const modalCat = document.getElementById('modal-cat');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');

  const openModal = card => {
    const imgBox = card.querySelector('.card__img');
    modalImg.style.background = getComputedStyle(imgBox).backgroundImage;
    modalImg.textContent = card.dataset.icon;
    modalCat.textContent = card.dataset.category;
    modalTitle.textContent = card.querySelector('h3').textContent;
    modalDesc.textContent = card.querySelector('p').textContent;
    setModal(modal, true);
  };
  const closeModal = () => setModal(modal, false);

  document.getElementById('modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  /* ========== FUNCIONES COMPARTIDAS PARA VIDEOS ========== */
  // Crea las tarjetas de video dentro de un contenedor
  const renderVideos = (box, dir, list) => {
    box.innerHTML = '';
    list.forEach(v => {
      const item = document.createElement('article');
      item.className = 'video-card';
      item.innerHTML = `
        <video controls preload="metadata" playsinline src="${encodeURI(dir + v.file)}"></video>
        <div class="video-card__body">
          <h4>${v.title}</h4>
          <p>${v.desc}</p>
        </div>
      `;
      box.appendChild(item);
    });
  };

  // Solo un video a la vez dentro de un contenedor
  const onlyOnePlaying = box => {
    box.addEventListener('play', e => {
      box.querySelectorAll('video').forEach(vid => {
        if (vid !== e.target) vid.pause();
      });
    }, true);
  };

  /* ========== VENTANA DE VIDEOS DE ANIMACIÓN ========== */
  // Los archivos deben estar en la carpeta "videos-animacion"
  const videoList = [
    { file: 'Animacion-Promocional-Liz_Campos-audio.mp4', title: 'Animación promocional', desc: 'Pieza promocional animada con audio.' },
    { file: 'elCambiazoLiiiiizCampos.mp4', title: 'El cambiazo', desc: 'Animación de transformación.' },
    { file: 'liz S12.mp4', title: 'Animación S12', desc: 'Proyecto de animación.' },
    { file: 'Morph02_LizzCampos.mp4', title: 'Morph 02', desc: 'Ejercicio de morphing.' },
    { file: 'Morph03-liz.mp4', title: 'Morph 03', desc: 'Ejercicio de morphing.' },
    { file: 'TRABAJO 2 LIZ.mp4', title: 'Trabajo 2', desc: 'Proyecto de animación.' },
    { file: 'trabajo 3 Liz PM.mp4', title: 'Trabajo 3', desc: 'Proyecto de animación.' },
    { file: 'trabajo 4 Liz.mp4', title: 'Trabajo 4', desc: 'Proyecto de animación.' },
    { file: 'vaso lizzzCampos.mp4', title: 'Vaso', desc: 'Animación de objeto.' }
  ];

  const videoModal = document.getElementById('video-modal');
  const videosBox = document.getElementById('videos');
  onlyOnePlaying(videosBox);

  const openVideoModal = () => {
    renderVideos(videosBox, 'videos-animacion/', videoList);
    setModal(videoModal, true);
    videoModal.querySelector('.modal__scroll').scrollTop = 0;
  };

  const closeVideoModal = () => {
    videosBox.innerHTML = ''; // detiene los videos y libera memoria
    setModal(videoModal, false);
  };

  document.getElementById('video-modal-close').addEventListener('click', closeVideoModal);
  videoModal.addEventListener('click', e => { if (e.target === videoModal) closeVideoModal(); });

  /* ========== VENTANA DE EDICIÓN: CARPETAS ========== */
  // Rutas y nombres iguales a los de tu carpeta "edicion videos"
  const editFolders = [
    {
      name: 'MULTIMEDIA TV',
      dir: 'edicion videos/MultimediaTV/',
      desc: 'Videos editados para Multimedia TV.',
      videos: [
        { file: 'fiestasCuenca-MultimediaTV.mp4', title: 'Fiestas de Cuenca', desc: 'Multimedia TV' },
        { file: 'Eccuador-MultimediaTv.mp4', title: 'Ecuador', desc: 'Multimedia TV' },
        { file: 'cineafe-Multimedia Tv.mp4', title: 'Cineafe', desc: 'Multimedia TV' }
      ]
    },
    {
      name: 'GAMMER STATION',
      dir: 'edicion videos/GAMMER STATION/',
      desc: 'Videos editados para Gammer Station.',
      videos: [
        { file: 'Anuncio Toneo-GAMMER STATION.mp4', title: 'Anuncio torneo', desc: 'Gammer Station' },
        { file: 'DIA1FERIA-GAMMER STATION.mp4', title: 'Día 1 de la feria', desc: 'Gammer Station' },
        { file: 'DISFRUTAMOS-GAMMER STATION.mp4', title: 'Disfrutamos', desc: 'Gammer Station' },
        { file: 'INFORMATIVO 1-GAMMER STATION.mp4', title: 'Informativo 1', desc: 'Gammer Station' },
        { file: 'INFORMATIVO 2- GAMMER STATION.mp4', title: 'Informativo 2', desc: 'Gammer Station' }
      ]
    }
  ];

  const folderModal = document.getElementById('folder-modal');
  const foldersBox = document.getElementById('folders');
  const folderVideos = document.getElementById('folder-videos');
  const folderBack = document.getElementById('folder-back');
  const folderTitle = document.getElementById('folder-title');
  const folderLead = document.getElementById('folder-lead');
  onlyOnePlaying(folderVideos);

  // Vista 1: las dos carpetas
  const showFolders = () => {
    folderVideos.innerHTML = '';
    folderVideos.hidden = true;
    folderBack.hidden = true;
    foldersBox.hidden = false;
    folderTitle.textContent = 'Mis proyectos de edición';
    folderLead.textContent = 'Elige una carpeta para ver los videos.';

    foldersBox.innerHTML = '';
    editFolders.forEach(folder => {
      const btn = document.createElement('button');
      btn.className = 'folder';
      btn.innerHTML = `
        <span class="folder__icon">📁</span>
        <span class="folder__name">${folder.name}</span>
        <span class="folder__count">${folder.videos.length} videos</span>
      `;
      btn.addEventListener('click', () => openFolder(folder));
      foldersBox.appendChild(btn);
    });
  };

  // Vista 2: los videos de la carpeta elegida
  const openFolder = folder => {
    foldersBox.hidden = true;
    folderVideos.hidden = false;
    folderBack.hidden = false;
    folderTitle.textContent = folder.name;
    folderLead.textContent = folder.desc;
    renderVideos(folderVideos, folder.dir, folder.videos);
    folderModal.querySelector('.modal__scroll').scrollTop = 0;
  };

  const openFolderModal = () => {
    showFolders();
    setModal(folderModal, true);
  };

  const closeFolderModal = () => {
    folderVideos.innerHTML = ''; // detiene los videos
    setModal(folderModal, false);
  };

  folderBack.addEventListener('click', showFolders);
  document.getElementById('folder-modal-close').addEventListener('click', closeFolderModal);
  folderModal.addEventListener('click', e => { if (e.target === folderModal) closeFolderModal(); });

  /* ========== VENTANA DE DISEÑO GRÁFICO: DOCUMENTOS ========== */
  // Los PDF están en la carpeta "diseño grafico" y las miniaturas en "imagenes/miniaturas".
  // Los nombres de "file" deben ser IGUALES a los de tus archivos.
  // type: 'interactive' abre el portafolio interactivo de Lorelay; 'pdf' abre el visor de PDF.
  const designDir = 'diseño grafico/';
  const designDocs = [
    {
      type: 'interactive',
      file: 'Diseño Portafolio Interactivo.pdf',
      title: 'Portafolio interactivo · Lorelay Bové',
      desc: 'Presentación interactiva de la artista visual: portada, biografía, galería y mapa de su tienda. Navega con los botones.',
      tag: 'Interactivo',
      cta: 'Abrir experiencia →',
      thumb: 'imagenes/miniaturas/portafolio-interactivo.jpg'
    },
    {
      type: 'pdf',
      file: 'Afiche de FESTIVAL ROCKMASTER CUENCA.pdf',
      title: 'Festival Gastronómico · Expresiones de mi tierra',
      desc: 'Afiche del festival en el Parque de la Familia, Cuenca, con ingreso libre y auspiciantes.',
      tag: 'Afiche',
      cta: 'Ver afiche →',
      thumb: 'imagenes/miniaturas/festival-gastronomico.jpg'
    },
    {
      type: 'pdf',
      file: 'Afiche Modern Construction Company.pdf',
      title: 'Modern Construction Company',
      desc: 'Afiche de convocatoria laboral «¿Listo para construir el futuro?» para una empresa de construcción.',
      tag: 'Afiche',
      cta: 'Ver afiche →',
      thumb: 'imagenes/miniaturas/construction-company.jpg'
    },
    {
      type: 'pdf',
      file: 'Diseño-triptico.pdf',
      title: 'Tríptico UX & UI · La armonía digital',
      desc: 'Tríptico para Lish Mood Studio que compara UX y UI con la metáfora de un director de orquesta.',
      tag: 'Tríptico',
      cta: 'Ver tríptico →',
      thumb: 'imagenes/miniaturas/triptico-uxui.jpg'
    },
    {
      type: 'pdf',
      file: 'Menu comida cina.pdf',
      title: 'Menú BambooBite · Cocina china',
      desc: 'Identidad y menú de 8 páginas: logo, patrones de bambú, platos y redes sociales.',
      tag: 'Menú · Branding',
      cta: 'Ver menú →',
      thumb: 'imagenes/miniaturas/menu-bamboobite.jpg'
    },
    {
      type: 'pdf',
      file: 'UI PACK DESING.pdf',
      title: 'UI Pack · ArkaVict',
      desc: 'Paleta, tipografías, botones, menú y página web para una tienda de accesorios victorianos.',
      tag: 'UI Pack',
      cta: 'Ver UI Pack →',
      thumb: 'imagenes/miniaturas/ui-pack-arkavict.jpg'
    }
  ];

  const designModal = document.getElementById('design-modal');
  const docsBox = document.getElementById('docs');
  const docViewer = document.getElementById('doc-viewer');
  const docFrame = document.getElementById('doc-frame');
  const docOpen = document.getElementById('doc-open');
  const docDownload = document.getElementById('doc-download');
  const designBack = document.getElementById('design-back');
  const designTitle = document.getElementById('design-title');
  const designLead = document.getElementById('design-lead');

  const docUrl = doc => encodeURI(designDir + doc.file);

  // Vista 1: tarjetas de todos los documentos
  const showDocs = () => {
    docFrame.src = 'about:blank'; // libera el visor
    docViewer.hidden = true;
    designBack.hidden = true;
    docsBox.hidden = false;
    designTitle.textContent = 'Mis proyectos de diseño gráfico';
    designLead.textContent = 'Elige un proyecto para verlo.';

    docsBox.innerHTML = '';
    designDocs.forEach(doc => {
      const btn = document.createElement('button');
      btn.className = 'doc-card' + (doc.type === 'interactive' ? ' doc-card--live' : '');
      btn.innerHTML = `
        <span class="doc-card__thumb">
          <img src="${encodeURI(doc.thumb)}" alt="Vista previa de ${doc.title}" loading="lazy">
          <span class="doc-card__badge">${doc.tag}</span>
        </span>
        <span class="doc-card__body">
          <span class="doc-card__title">${doc.title}</span>
          <span class="doc-card__desc">${doc.desc}</span>
          <span class="doc-card__cta">${doc.cta}</span>
        </span>
      `;
      btn.addEventListener('click', () => openDoc(doc));
      docsBox.appendChild(btn);
    });
  };

  // Vista 2: visor del PDF elegido (o el portafolio interactivo)
  const openDoc = doc => {
    if (doc.type === 'interactive') { openLorelayModal(); return; }

    docsBox.hidden = true;
    docViewer.hidden = false;
    designBack.hidden = false;
    designTitle.textContent = doc.title;
    designLead.textContent = doc.desc;
    docOpen.href = docUrl(doc);
    docDownload.href = docUrl(doc);
    docDownload.setAttribute('download', doc.file);
    docFrame.src = docUrl(doc) + '#view=FitH';
    designModal.querySelector('.modal__scroll').scrollTop = 0;
  };

  const openDesignModal = () => {
    showDocs();
    setModal(designModal, true);
    designModal.querySelector('.modal__scroll').scrollTop = 0;
  };

  const closeDesignModal = () => {
    docFrame.src = 'about:blank';
    setModal(designModal, false);
  };

  designBack.addEventListener('click', showDocs);
  document.getElementById('design-modal-close').addEventListener('click', closeDesignModal);
  designModal.addEventListener('click', e => { if (e.target === designModal) closeDesignModal(); });

  /* ========== VENTANA DE FOTOGRAFÍAS: 3 CARPETAS ========== */
  // Estructura de carpetas:
  //   Fotografias/Fotografias/naturaleza/  (y parejas/, artistica/)
  // Cada foto tiene "file" (nombre exacto del archivo) y "alt" (descripción de la imagen).
  const photoRoot = 'Fotografias/Fotografias/';
  const photoFolders = [
    {
      name: 'NATURALEZA',
      icon: '🌿',
      dir: 'naturaleza/',
      desc: 'Flores y rincones del jardín, capturados de cerca.',
      photos: [
        { file: 'naturaleza-1.jpg', alt: 'Margaritas blancas con gotas de agua' },
        { file: 'naturaleza-2.jpg', alt: 'Hortensia azul y morada en el jardín' },
        { file: 'naturaleza-3.jpg', alt: 'Rosa fucsia con capullos' }
      ]
    },
    {
      name: 'PAREJAS',
      icon: '💞',
      dir: 'parejas/',
      desc: 'Momentos de cariño, complicidad y celebración en pareja.',
      photos: [
        { file: 'pareja-1.jpg', alt: 'Pareja sonriendo con una rosa roja y un globo de corazón' },
        { file: 'pareja-2.jpg', alt: 'Pareja abrazada con los ojos cerrados y una rosa' },
        { file: 'pareja-3.jpg', alt: 'Pareja sentada junta, ella apoyada en su hombro' },
        { file: 'pareja-4.jpg', alt: 'Pareja sentada, ella recostada sobre él' },
        { file: 'pareja-5.jpg', alt: 'Pareja abrazada con las frentes juntas' },
        { file: 'pareja-6.jpg', alt: 'Pareja intercambiando una rosa roja' },
        { file: 'pareja-7.jpg', alt: 'Pareja compartiendo un momento con una rosa' },
        { file: 'pareja-8.jpg', alt: 'Pareja abrazándose' }
      ]
    },
    {
      name: 'ARTÍSTICA',
      icon: '🎨',
      dir: 'artistica/',
      desc: 'Fotografía narrativa, retrato y de objetos.',
      photos: [
        { file: 'artistica-narrativa.jpg', alt: 'Joven jugando ping pong frente a una pared amarilla' },
        { file: 'artistica-retrato.jpg', alt: 'Joven de espaldas señalando su camiseta con un auto Mazda RX-7' },
        { file: 'artistica-objeto.jpg', alt: 'Piezas de ajedrez sobre un tablero de madera' }
      ]
    }
  ];

  const photoModal = document.getElementById('photo-modal');
  const photoFoldersBox = document.getElementById('photo-folders');
  const photoGallery = document.getElementById('photo-gallery');
  const photoBack = document.getElementById('photo-back');
  const photoTitle = document.getElementById('photo-title');
  const photoLead = document.getElementById('photo-lead');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCounter = document.getElementById('lightbox-counter');
  let currentPhotos = [];   // [{ src, alt }]
  let photoIndex = 0;

  // Vista 1: las 3 carpetas
  const showPhotoFolders = () => {
    photoGallery.innerHTML = '';
    photoGallery.hidden = true;
    photoBack.hidden = true;
    photoFoldersBox.hidden = false;
    photoTitle.textContent = 'Mis fotografías';
    photoLead.textContent = 'Elige una carpeta para ver las fotos.';

    photoFoldersBox.innerHTML = '';
    photoFolders.forEach(folder => {
      const btn = document.createElement('button');
      btn.className = 'folder';
      btn.innerHTML = `
        <span class="folder__icon">${folder.icon}</span>
        <span class="folder__name">${folder.name}</span>
        <span class="folder__count">${folder.photos.length} fotos</span>
      `;
      btn.addEventListener('click', () => openPhotoFolder(folder));
      photoFoldersBox.appendChild(btn);
    });
  };

  // Vista 2: las fotos de la carpeta elegida
  const openPhotoFolder = folder => {
    photoFoldersBox.hidden = true;
    photoGallery.hidden = false;
    photoBack.hidden = false;
    photoTitle.textContent = folder.name;
    photoLead.textContent = folder.desc;

    currentPhotos = folder.photos.map(p => ({ src: encodeURI(photoRoot + folder.dir + p.file), alt: p.alt }));
    photoGallery.innerHTML = '';

    if (!currentPhotos.length) {
      photoGallery.innerHTML = '<p class="gallery__empty">Pronto habrá fotos aquí ✨</p>';
      return;
    }

    currentPhotos.forEach((photo, i) => {
      const item = document.createElement('button');
      item.className = 'gallery__item';
      item.setAttribute('aria-label', `Ampliar foto: ${photo.alt}`);
      item.innerHTML = `<img src="${photo.src}" alt="${photo.alt}" loading="lazy" decoding="async">`;
      // Si una foto no existe, se oculta en lugar de mostrar una imagen rota
      item.querySelector('img').addEventListener('error', () => item.remove());
      item.addEventListener('click', () => openLightbox(i));
      photoGallery.appendChild(item);
    });
    photoModal.querySelector('.modal__scroll').scrollTop = 0;
  };

  const openPhotoModal = () => {
    showPhotoFolders();
    setModal(photoModal, true);
    photoModal.querySelector('.modal__scroll').scrollTop = 0;
  };

  const closePhotoModal = () => {
    photoGallery.innerHTML = '';
    setModal(photoModal, false);
  };

  // Visor de foto grande (con flechas y contador)
  const showLightbox = i => {
    photoIndex = (i + currentPhotos.length) % currentPhotos.length;
    const photo = currentPhotos[photoIndex];
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    lightboxCounter.textContent = `${photoIndex + 1} / ${currentPhotos.length}`;
  };
  const openLightbox = i => { showLightbox(i); setModal(lightbox, true); };
  const closeLightbox = () => setModal(lightbox, false);

  photoBack.addEventListener('click', showPhotoFolders);
  document.getElementById('photo-modal-close').addEventListener('click', closePhotoModal);
  photoModal.addEventListener('click', e => { if (e.target === photoModal) closePhotoModal(); });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev').addEventListener('click', () => showLightbox(photoIndex - 1));
  document.getElementById('lightbox-next').addEventListener('click', () => showLightbox(photoIndex + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  /* ========== PORTAFOLIO INTERACTIVO: LORELAY BOVÉ ========== */
  const lorelayModal = document.getElementById('lorelay-modal');
  const lbPages = document.querySelectorAll('.lb__page');
  const lbMain = document.getElementById('lb-main');
  const lbCounter = document.getElementById('lb-counter');
  const lbThumbs = document.querySelectorAll('.lb__thumb');
  let lbIndex = 0;

  // Enlace al PDF original dentro de la ventana
  const lorelayDoc = designDocs.find(d => d.type === 'interactive');
  document.getElementById('lorelay-pdf').href = docUrl(lorelayDoc);

  // Cambia de página (0 portada, 1 biografía, 2 galería, 3 mapa)
  const goToLbPage = n => {
    lbIndex = Math.max(0, Math.min(lbPages.length - 1, n));
    lbPages.forEach((page, i) => {
      page.classList.toggle('is-active', i === lbIndex);
      page.setAttribute('aria-hidden', i === lbIndex ? 'false' : 'true');
    });
  };

  // Todos los botones con data-lb-go="N" llevan a la página N
  document.querySelectorAll('[data-lb-go]').forEach(btn => {
    btn.addEventListener('click', () => goToLbPage(+btn.dataset.lbGo));
  });

  // Galería: al hacer clic en una miniatura cambia la imagen grande
  lbThumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      if (thumb.classList.contains('is-active')) return;
      lbThumbs.forEach(t => t.classList.remove('is-active'));
      thumb.classList.add('is-active');
      lbMain.classList.add('swap');
      setTimeout(() => {
        lbMain.src = thumb.dataset.big;
        lbMain.alt = thumb.dataset.alt;
        lbCounter.textContent = `${i + 1} / ${lbThumbs.length}`;
        lbMain.classList.remove('swap');
      }, 220);
    });
  });

  // Destellos dorados aleatorios en las páginas decoradas
  document.querySelectorAll('.lb__sparks').forEach(box => {
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      const size = 0.3 + Math.random() * 0.5;
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.width = s.style.height = size + 'cqw';
      s.style.animationDelay = Math.random() * 4 + 's';
      s.style.animationDuration = 2.5 + Math.random() * 3 + 's';
      box.appendChild(s);
    }
  });

  const openLorelayModal = () => {
    goToLbPage(0);
    setModal(lorelayModal, true);
  };
  const closeLorelayModal = () => setModal(lorelayModal, false);

  document.getElementById('lorelay-close').addEventListener('click', closeLorelayModal);
  lorelayModal.addEventListener('click', e => { if (e.target === lorelayModal) closeLorelayModal(); });

  /* ========== TECLADO: ESCAPE Y FLECHAS ========== */
  document.addEventListener('keydown', e => {
    // Visor de foto grande abierto: flechas cambian de foto y Escape lo cierra
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') showLightbox(photoIndex + 1);
      else if (e.key === 'ArrowLeft') showLightbox(photoIndex - 1);
      return;
    }
    // Portafolio interactivo abierto: flechas cambian de página y Escape lo cierra
    if (lorelayModal.classList.contains('open')) {
      if (e.key === 'Escape') closeLorelayModal();
      else if (e.key === 'ArrowRight') goToLbPage(lbIndex + 1);
      else if (e.key === 'ArrowLeft') goToLbPage(lbIndex - 1);
      return;
    }
    if (e.key === 'Escape') {
      closeModal(); closeVideoModal(); closeFolderModal(); closeDesignModal(); closePhotoModal();
    }
  });

  /* ========== BOTÓN "VER DETALLE" DE CADA TARJETA ========== */
  cards.forEach(card => {
    card.querySelector('.card__link').addEventListener('click', () => {
      if (card.dataset.type === 'videos') openVideoModal();
      else if (card.dataset.type === 'folders') openFolderModal();
      else if (card.dataset.type === 'design') openDesignModal();
      else if (card.dataset.type === 'photos') openPhotoModal();
      else openModal(card);
    });
  });

  /* ========== COMPOSICIÓN GRÁFICA CON CANVAS ========== */
  const canvas = document.getElementById('art');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const palette = ['#4B2E83', '#A78BFA', '#E9D8FD', '#D4AF37', '#FAFAF8'];

  const rand = (min, max) => Math.random() * (max - min) + min;

  // Destello de 4 puntas
  const drawSparkle = (x, y, size, color, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(0, 0, size, 0);
    ctx.quadraticCurveTo(0, 0, 0, size);
    ctx.quadraticCurveTo(0, 0, -size, 0);
    ctx.quadraticCurveTo(0, 0, 0, -size);
    ctx.fill();
    ctx.restore();
  };

  // Flor de líneas con pétalos
  const drawFlower = (cx, cy, radius, petals, color, alpha, rotation) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 / petals) * i);
      ctx.beginPath();
      ctx.ellipse(0, -radius / 2, radius * 0.17, radius / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  const drawArt = () => {
    // Fondo en degradado azul oscuro → morado real
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1B1B3A');
    bg.addColorStop(0.6, '#2D2060');
    bg.addColorStop(1, '#4B2E83');
    ctx.globalAlpha = 1;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Círculos translúcidos aleatorios
    for (let i = 0; i < 45; i++) {
      const r = rand(15, 110);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      const color = palette[Math.floor(rand(0, 4))];
      ctx.save();
      ctx.translate(rand(0, W), rand(0, H));
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = rand(0.08, 0.3);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ondas suaves
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.strokeStyle = i % 2 ? '#A78BFA' : '#E9D8FD';
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 1.5;
      const amp = rand(20, 60), off = rand(0, H), freq = rand(0.006, 0.014);
      for (let x = 0; x <= W; x += 6) {
        const y = off + Math.sin(x * freq + i) * amp;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Flor central (capas)
    const cx = W / 2, cy = H / 2 - 30;
    drawFlower(cx, cy, 230, 10, '#E9D8FD', 0.45, rand(0, 1));
    drawFlower(cx, cy, 160, 8,  '#A78BFA', 0.6,  rand(0, 1));
    drawFlower(cx, cy, 95,  6,  '#D4AF37', 0.8,  rand(0, 1));

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();

    // Destellos
    for (let i = 0; i < 18; i++) {
      drawSparkle(
        rand(20, W - 20), rand(20, H - 20),
        rand(6, 20),
        palette[Math.floor(rand(1, 5))],
        rand(0.5, 1)
      );
    }

    // Texto
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FAFAF8';
    ctx.font = '72px "Great Vibes", cursive';
    ctx.fillText('Lizbeth Campos', cx, H - 70);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 18px "Nunito Sans", sans-serif';
    ctx.fillText('DISEÑO GRÁFICO  ·  ANIMACIÓN  ·  EDICIÓN DE VIDEOS', cx, H - 32);
  };

  // Espera a que carguen las fuentes para dibujar el texto correctamente
  Promise.all([
    document.fonts.load('72px "Great Vibes"'),
    document.fonts.load('600 18px "Nunito Sans"')
  ]).catch(() => {}).then(drawArt);

  /* ========== INTERACCIÓN 4: BOTONES DEL CANVAS ========== */
  document.getElementById('btn-generate').addEventListener('click', drawArt);

  document.getElementById('btn-download').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'composicion-lizbeth.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  /* ========== INTERACCIÓN 5: VALIDACIÓN DEL FORMULARIO ========== */
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');

  const showError = (input, msg) => {
    input.classList.toggle('invalid', !!msg);
    input.parentElement.querySelector('.error').textContent = msg;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    success.textContent = '';

    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const message = form.querySelector('#message');
    let valid = true;

    if (name.value.trim().length < 2) { showError(name, 'Ingresa tu nombre.'); valid = false; }
    else showError(name, '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { showError(email, 'Ingresa un correo válido.'); valid = false; }
    else showError(email, '');

    if (message.value.trim().length < 10) { showError(message, 'El mensaje debe tener al menos 10 caracteres.'); valid = false; }
    else showError(message, '');

    if (valid) {
      // Formulario demostrativo: aquí podrías conectar Formspree o EmailJS
      success.textContent = '¡Gracias! Tu mensaje fue enviado correctamente ✨';
      form.reset();
    }
  });

  /* ========== AÑO AUTOMÁTICO EN EL FOOTER ========== */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ========== EFECTO PARALLAX EN LA PORTADA ========== */
  const hero = document.querySelector('.hero');
  const heroImg = document.querySelector('.hero__image img');
  const deco = document.querySelectorAll('.hero__flower, .hero__leaves');

  if (hero && window.matchMedia('(min-width: 901px)').matches) {
    hero.addEventListener('mousemove', e => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      heroImg.style.transform = `translate(${x * -12}px, ${y * -8}px)`;
      deco.forEach((el, i) => {
        el.style.translate = `${x * 14 * (i + 1)}px ${y * 10 * (i + 1)}px`;
      });
    });
  }
});

/* ========== VENTANA DE LOGOS ========== */
document.addEventListener('DOMContentLoaded', () => {
  const card = document.getElementById('card-logos');
  if (!card) return;

  // Imágenes de la carpeta "logos"
  const logos = [
    { name: 'Lish Mood', versions: [
      { src: 'logos/lishmood-color.png', label: 'Color' },
      { src: 'logos/lishmood-negro.png', label: 'Blanco y negro' }
    ] },
    { name: 'ArkaVict', versions: [
      { src: 'logos/arkavict-color.png', label: 'Color' },
      { src: 'logos/arkavict-negro.png', label: 'Blanco y negro' }
    ] },
    { name: 'IA vs Arte', versions: [
      { src: 'logos/ia-arte-color.png', label: 'Versión digital' },
      { src: 'logos/ia-arte-boceto.png', label: 'Boceto a mano' }
    ] }
  ];

  // Crea la ventana
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="modal__box modal__box--wide" role="dialog" aria-modal="true" aria-label="Mis logos">
      <button class="modal__close" aria-label="Cerrar">×</button>
      <div class="modal__scroll">
        <span class="tag">Diseño gráfico</span>
        <h3>Identidad de marca</h3>
        <p class="modal__lead">Haz clic en un logo para verlo en grande.</p>
        <div class="logos">
          ${logos.map(brand => `
            <section class="logos__brand">
              <h4>${brand.name}</h4>
              ${brand.versions.map(v => `
                <button class="logos__item">
                  <img src="${v.src}" alt="Logo ${brand.name}, ${v.label}">
                  <span>${v.label}</span>
                </button>
              `).join('')}
            </section>
          `).join('')}
        </div>
        <div class="logos__zoom" hidden>
          <button class="back-btn">← Volver a los logos</button>
          <img src="" alt="">
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const grid = modal.querySelector('.logos');
  const zoom = modal.querySelector('.logos__zoom');
  const zoomImg = zoom.querySelector('img');
  const scroll = modal.querySelector('.modal__scroll');

  const showGrid = () => { zoom.hidden = true; grid.hidden = false; };

  const setOpen = open => {
    modal.classList.toggle('open', open);
    modal.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  };

  grid.querySelectorAll('.logos__item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      zoomImg.src = img.src;
      zoomImg.alt = img.alt;
      grid.hidden = true;
      zoom.hidden = false;
      scroll.scrollTop = 0;
    });
  });

  zoom.querySelector('.back-btn').addEventListener('click', showGrid);
  modal.querySelector('.modal__close').addEventListener('click', () => setOpen(false));
  modal.addEventListener('click', e => { if (e.target === modal) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  // Reemplaza el botón para quitarle la ventana anterior
  const oldButton = card.querySelector('.card__link');
  const button = oldButton.cloneNode(true);
  oldButton.replaceWith(button);
  button.addEventListener('click', () => {
    showGrid();
    setOpen(true);
    scroll.scrollTop = 0;
  });
});


/* ========== MÚSICA DE FONDO ========== */
document.addEventListener('DOMContentLoaded', () => {
  const musica = document.getElementById('musica');
  const boton = document.getElementById('btn-musica');
  musica.volume = 0.3; // volumen (de 0 a 1)

  boton.addEventListener('click', () => {
    if (musica.paused) musica.play();
    else musica.pause();
  });

  // Cambia el icono del botón
  const actualizar = () => {
    const suena = !musica.paused;
    boton.classList.toggle('playing', suena);
    boton.textContent = suena ? '⏸' : '🎵';
    boton.setAttribute('aria-label', suena ? 'Pausar música' : 'Reproducir música');
  };
  musica.addEventListener('play', actualizar);
  musica.addEventListener('pause', actualizar);

  // Al hacer clic en cualquier parte del cuadro, se abre
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', e => {
      if (!e.target.closest('.card__link')) card.querySelector('.card__link').click();
    });
  });

  // Pausa al abrir una ventana y continúa al salir
  let reanudar = false;
  const revisarVentanas = () => {
    const abierta = document.querySelector('.modal.open');
    if (abierta && !musica.paused) {
      reanudar = true;
      musica.pause();
    } else if (!abierta && reanudar) {
      reanudar = false;
      musica.play();
    }
  };
  new MutationObserver(revisarVentanas).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class']
  });
});
