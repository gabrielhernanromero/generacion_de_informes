#!/usr/bin/env bash
# Genera imagenes SVG de reemplazo (placeholders) para la carpeta assets/.
# Solo se usa para poblar la plantilla de ejemplo: se puede borrar sin afectar el sitio.
set -e

make_svg () {
  path="$1"; w="$2"; h="$3"; title="$4"; sub="$5"
  fs_title=$(( w / 22 ))
  fs_sub=$(( w / 42 ))
  if [ "$fs_title" -gt 46 ]; then fs_title=46; fi
  if [ "$fs_title" -lt 16 ]; then fs_title=16; fi
  if [ "$fs_sub" -gt 22 ]; then fs_sub=22; fi
  if [ "$fs_sub" -lt 11 ]; then fs_sub=11; fi
  cat > "$path" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="$w" height="$h" viewBox="0 0 $w $h">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2b2d31"/>
      <stop offset="1" stop-color="#1c1d20"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#3a3d42" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#grid)" opacity="0.35"/>
  <rect x="0" y="0" width="100%" height="6" fill="#f47107"/>
  <circle cx="${w}.0" cy="0" r="0" opacity="0"/>
  <g opacity="0.9">
    <rect x="24" y="24" width="14" height="14" rx="3" fill="#5364ff"/>
  </g>
  <text x="50%" y="47%" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="$fs_title" font-weight="700" text-anchor="middle" letter-spacing="1">$title</text>
  <text x="50%" y="58%" fill="#9a9ca3" font-family="Arial, Helvetica, sans-serif" font-size="$fs_sub" text-anchor="middle">$sub</text>
  <rect x="0.5" y="0.5" width="$((w-1))" height="$((h-1))" fill="none" stroke="#3a3d42" stroke-width="1"/>
</svg>
SVG
}

# PORTADA
make_svg "assets/portada/portada.svg" 1920 1080 "IRON TOWER" "Reemplazar por imagen HERO 1920x1080 (assets/portada/portada.svg)"

# LOGO (fondo transparente)
cat > assets/logo.svg <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="260" height="72" viewBox="0 0 260 72">
  <rect x="0" y="16" width="40" height="40" rx="8" fill="#f47107"/>
  <path d="M12 44 L20 24 L28 44 M15 38 H25" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="52" y="34" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="1">IRON TOWER</text>
  <text x="52" y="52" fill="#5364ff" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="600" letter-spacing="2">TRABAJOS EN ALTURA</text>
</svg>
SVG

# INSTAGRAM
make_svg "assets/instagram/perfil.svg" 1080 1080 "INSTAGRAM" "Captura de perfil (1080x1080)"
make_svg "assets/instagram/post1.svg" 600 600 "POST 1" "Reemplazar imagen"
make_svg "assets/instagram/post2.svg" 600 600 "POST 2" "Reemplazar imagen"
make_svg "assets/instagram/post3.svg" 600 600 "POST 3" "Reemplazar imagen"
make_svg "assets/instagram/post4.svg" 600 600 "POST 4" "Reemplazar imagen"
make_svg "assets/instagram/post5.svg" 600 600 "POST 5" "Reemplazar imagen"
make_svg "assets/instagram/post6.svg" 600 600 "POST 6" "Reemplazar imagen"
make_svg "assets/instagram/reel1.svg" 400 700 "REEL 1" "Portada de reel (9:16)"
make_svg "assets/instagram/reel2.svg" 400 700 "REEL 2" "Portada de reel (9:16)"
make_svg "assets/instagram/reel3.svg" 400 700 "REEL 3" "Portada de reel (9:16)"
make_svg "assets/instagram/grafico.svg" 1000 520 "GRAFICO DE CRECIMIENTO" "Exportar grafico como imagen y reemplazar"

# FACEBOOK
make_svg "assets/facebook/perfil.svg" 1200 675 "FACEBOOK" "Captura de perfil / portada"
make_svg "assets/facebook/post1.svg" 700 500 "PUBLICACION 1" "Reemplazar imagen"
make_svg "assets/facebook/post2.svg" 700 500 "PUBLICACION 2" "Reemplazar imagen"

# LINKEDIN
make_svg "assets/linkedin/perfil.svg" 1200 675 "LINKEDIN" "Captura de perfil de empresa"
make_svg "assets/linkedin/post1.svg" 700 500 "PUBLICACION 1" "Reemplazar imagen"
make_svg "assets/linkedin/post2.svg" 700 500 "PUBLICACION 2" "Reemplazar imagen"

# GOOGLE BUSINESS
make_svg "assets/google-business/perfil.svg" 1200 675 "GOOGLE BUSINESS PROFILE" "Captura de ficha de negocio"

# ANALYTICS
make_svg "assets/analytics/dashboard.svg" 1400 800 "GOOGLE ANALYTICS" "Captura del dashboard (GA4)"
make_svg "assets/analytics/fuentes-trafico.svg" 1000 560 "FUENTES DE TRAFICO" "Captura o grafico exportado"

# SITIO WEB
make_svg "assets/web/home.svg" 1300 900 "SITIO WEB - HOME" "Captura de pantalla completa"
make_svg "assets/web/blog.svg" 1300 900 "SITIO WEB - BLOG" "Captura de pantalla completa"
make_svg "assets/web/articulo.svg" 1300 900 "SITIO WEB - ARTICULO" "Captura de pantalla completa"

# BLOG
make_svg "assets/blog/blog1.svg" 700 460 "BLOG 1" "Imagen destacada del articulo"
make_svg "assets/blog/blog2.svg" 700 460 "BLOG 2" "Imagen destacada del articulo"
make_svg "assets/blog/blog3.svg" 700 460 "BLOG 3" "Imagen destacada del articulo"

echo "Placeholders generados."

# RESUMEN GENERAL (nuevos placeholders agregados)
make_svg "assets/google-business/post1.svg" 500 380 "PUBLICACION GBP 1" "Reemplazar imagen"
make_svg "assets/google-business/post2.svg" 500 380 "PUBLICACION GBP 2" "Reemplazar imagen"
