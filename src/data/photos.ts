// Photos used in the app. Every photo shown must have an entry here, and its credit (artist, licence,
// source page) is always displayed next to it. Wikimedia Commons photos are openly licensed; Ian Pain's
// are his own, used with permission.
export type Photo = {
  id: string; place: string; caption: string;
  square?: string;   // grid label of the square it is in, from data/square-summaries.json
  url: string;       // image URL (upload.wikimedia.org or photos.smugmug.com)
  artist: string; license: string; licenseUrl: string; source: string;
  sourceLabel?: string; // defaults to "Wikimedia Commons"
};

export const PHOTOS: Record<string, Photo> = {
  wistmans_wood: {
    id: "wistmans-wood", place: "Wistman's Wood", caption: "Stunted oaks and moss-covered boulders on the West Dart valley side.", square: "L9",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Wistman%27s_Wood%2C_Dartmoor_-_geograph.org.uk_-_4801741.jpg/1280px-Wistman%27s_Wood%2C_Dartmoor_-_geograph.org.uk_-_4801741.jpg",
    artist: "Alan Hunt", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", source: "https://commons.wikimedia.org/wiki/File:Wistman%27s_Wood,_Dartmoor_-_geograph.org.uk_-_4801741.jpg",
  },
  bowermans_nose: {
    id: "bowermans-nose", place: "Bowerman's Nose", caption: "A granite pillar standing out on the hillside near Manaton.", square: "J17",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Bowerman%27s_Nose_in_silhouette_-_geograph.org.uk_-_5674228.jpg/1280px-Bowerman%27s_Nose_in_silhouette_-_geograph.org.uk_-_5674228.jpg",
    artist: "David Smith", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", source: "https://commons.wikimedia.org/wiki/File:Bowerman%27s_Nose_in_silhouette_-_geograph.org.uk_-_5674228.jpg",
  },
  grimspound: {
    id: "grimspound", place: "Grimspound", caption: "Bronze Age hut circles inside a walled enclosure on Hameldown.", square: "I15",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Grimspound_circle_4.jpg/1280px-Grimspound_circle_4.jpg",
    artist: "Herby talk thyme", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Grimspound_circle_4.jpg",
  },
  postbridge: {
    id: "postbridge", place: "Postbridge clapper bridge", caption: "Granite slabs crossing the East Dart, older than the road bridge beside it.", square: "K12",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/The_Clapper_Bridge%2C_Postbridge_-_geograph.org.uk_-_4546191.jpg/1280px-The_Clapper_Bridge%2C_Postbridge_-_geograph.org.uk_-_4546191.jpg",
    artist: "Neil Theasby", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", source: "https://commons.wikimedia.org/wiki/File:The_Clapper_Bridge,_Postbridge_-_geograph.org.uk_-_4546191.jpg",
  },
  ian_tor_valley: {
    id: "ian-tor-valley", place: "Dartmoor tor at golden hour", caption: "Granite tor above a patchwork of moorland valley.",
    url: "https://photos.smugmug.com/Devon/i-7nwMcxG/1/KVLXMbQkZ2VcNRvK7qMvWk2mknkWnnczgMwThkt3x/XL/20160829-_Y4A7856-3-XL.jpg",
    artist: "Ian Pain", license: "© Ian Pain, used with permission", licenseUrl: "https://www.ianpain.co.uk/Devon",
    source: "https://www.ianpain.co.uk/Devon/i-7nwMcxG", sourceLabel: "ianpain.co.uk",
  },
  ian_tor_hawthorn: {
    id: "ian-tor-hawthorn", place: "Wind-bent hawthorn and tor", caption: "A lone hawthorn leaning away from the prevailing wind.",
    url: "https://photos.smugmug.com/Devon/i-RRD52TJ/0/KRMPgPtvgBwsx2z7vFMrzqVtqKzMGV9QkSJZ4fGFq/XL/0Y4A6810-Edit-2-XL.jpg",
    artist: "Ian Pain", license: "© Ian Pain, used with permission", licenseUrl: "https://www.ianpain.co.uk/Devon",
    source: "https://www.ianpain.co.uk/Devon/i-RRD52TJ", sourceLabel: "ianpain.co.uk",
  },
  ian_tor_spring: {
    id: "ian-tor-spring", place: "Tor in spring light", caption: "Lichen-covered granite beneath a bright sky.",
    url: "https://photos.smugmug.com/Devon/i-rHPDMJv/1/K2R2tgcdxhTNF6cH3gnkqcdv4c423cCg2ck2GXS75/XL/0Y4A6838-2-XL.jpg",
    artist: "Ian Pain", license: "© Ian Pain, used with permission", licenseUrl: "https://www.ianpain.co.uk/Devon",
    source: "https://www.ianpain.co.uk/Devon/i-rHPDMJv", sourceLabel: "ianpain.co.uk",
  },
};
