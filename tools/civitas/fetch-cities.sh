#!/bin/bash
# Fetch real place data from OSM Overpass API for northern Pakistan bbox
curl -s -X POST "https://overpass-api.de/api/interpreter" \
  --data-urlencode 'data=[out:json][timeout:120];
(
  node["place"~"^(city|town)$"](31.5,68.8,37.5,78.8);
  way["place"~"^(city|town)$"](31.5,68.8,37.5,78.8);
);
out tags center;' -o /home/z/my-project/tools/civitas/osm_places_raw.json
echo "exit: $?"
