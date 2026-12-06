export const MAPA_ESTILO = 'https://tiles.openfreemap.org/styles/dark'
export const BRASIL_BBOX: [[number, number], [number, number]] = [[-73.5, -33.5], [-34.8, 5]]

export function estiloMapa(map: any, brasil: boolean, pontos: readonly (readonly number[])[] = []) {
  const pinta = (id: string, prop: string, v: any) => { try { map.setPaintProperty(id, prop, v) } catch {} }
  const some = (id: string) => { try { map.setLayoutProperty(id, 'visibility', 'none') } catch {} }
  pinta('background', 'background-color', '#121019')
  pinta('water', 'fill-color', '#0c1222')
  pinta('landuse_residential', 'fill-color', '#15121d')
  pinta('landuse_park', 'fill-color', '#141a1b')
  pinta('landcover_wood', 'fill-color', '#151d1c')
  ;['highway_minor', 'highway_path'].forEach(id => { pinta(id, 'line-color', '#2a2334'); pinta(id, 'line-width', ['interpolate', ['exponential', 1.5], ['zoom'], 12, .4, 15, 1.4, 17, 3]) })
  ;['highway_major_inner', 'highway_major_subtle', 'highway_major_casing'].forEach(id => { pinta(id, 'line-color', '#5c2b4d'); pinta(id, 'line-width', ['interpolate', ['exponential', 1.5], ['zoom'], 8, .5, 12, 1, 15, 2.4, 17, 5]) })
  ;['highway_motorway_inner', 'highway_motorway_subtle', 'highway_motorway_casing'].forEach(id => { pinta(id, 'line-color', '#d0578a'); pinta(id, 'line-width', ['interpolate', ['exponential', 1.5], ['zoom'], 5, .6, 9, 1.2, 15, 3, 17, 6]) })
  pinta('boundary_state', 'line-color', 'rgba(232,121,160,.16)')
  ;['boundary_country_z0-4', 'boundary_country_z5-'].forEach(id => pinta(id, 'line-color', 'rgba(232,121,160,.6)'))
  ;['road_oneway', 'road_oneway_opposite', 'highway_name_other', 'highway_name_motorway', 'place_other', 'place_village', 'place_suburb', 'water_name', 'place_country_other', 'place_country_minor', 'place_country_major', 'place_state', 'place_town', 'place_city', 'railway', 'railway_dashline', 'railway_transit', 'railway_transit_dashline', 'railway_minor', 'railway_minor_dashline'].forEach(some)
  ;['place_city_large'].forEach(id => { pinta(id, 'text-color', 'rgba(255,255,255,.6)'); pinta(id, 'text-halo-color', '#14111f') })
  if (brasil) ['place_city_large', 'highway_minor', 'highway_path', 'highway_major_inner', 'highway_major_subtle', 'highway_major_casing', 'highway_motorway_inner', 'highway_motorway_subtle', 'highway_motorway_casing', 'building', 'aeroway-taxiway', 'aeroway-runway-casing', 'aeroway-area', 'aeroway-runway', 'road_area_pier', 'road_pier', 'waterway'].forEach(some)
  else ['place_city_large', 'boundary_state', 'boundary_country_z0-4', 'boundary_country_z5-'].forEach(some)
  ;['aeroway-runway', 'aeroway-taxiway', 'aeroway-runway-casing', 'aeroway-area', 'road_area_pier', 'road_pier'].forEach(some)
  pinta('building', 'fill-color', '#1d1828')
  pinta('building', 'fill-outline-color', '#2a2236')
  if (!brasil) return
  map.addSource('capitais', { type: 'geojson', data: { type: 'FeatureCollection', features: pontos.map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [c[0], c[1]] } })) } })
  map.addLayer({ id: 'cap-halo', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 13, 'circle-color': '#e879a0', 'circle-opacity': .2, 'circle-blur': .7 } })
  map.addLayer({ id: 'cap-ponto', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 4.5, 'circle-color': '#e879a0', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } })
}
