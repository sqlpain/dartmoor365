// Openly licensed photos from Wikimedia Commons. Every photo shown in the app must have an entry here,
// and the credit (artist, licence, source page) is always displayed next to it.
export type Photo = {
  id: string; place: string; square: string; // grid label of the square it is in, from data/square-summaries.json
  caption: string;
  url: string;       // 1280px rendition on upload.wikimedia.org
  artist: string; license: string; licenseUrl: string; source: string;
};

export const PHOTOS: Record<string, Photo> = {
  wistmans_wood: {
    place: "Wistman's Wood",
    caption: "Stunted oaks and moss-covered boulders on the West Dart valley side.",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Wistman%27s_Wood%2C_Dartmoor_-_geograph.org.uk_-_4801741.jpg/1280px-Wistman%27s_Wood%2C_Dartmoor_-_geograph.org.uk_-_4801741.jpg",
    artist: "Alan Hunt",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source: "https://commons.wikimedia.org/wiki/File:Wistman%27s_Wood,_Dartmoor_-_geograph.org.uk_-_4801741.jpg",
    id: "wistmans-wood",
    square: "L9",
  },
  bowermans_nose: {
    place: "Bowerman's Nose",
    caption: "A granite pillar standing out on the hillside near Manaton.",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Bowerman%27s_Nose_in_silhouette_-_geograph.org.uk_-_5674228.jpg/1280px-Bowerman%27s_Nose_in_silhouette_-_geograph.org.uk_-_5674228.jpg",
    artist: "David Smith",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source: "https://commons.wikimedia.org/wiki/File:Bowerman%27s_Nose_in_silhouette_-_geograph.org.uk_-_5674228.jpg",
    id: "bowermans-nose",
    square: "J17",
  },
  grimspound: {
    place: "Grimspound",
    caption: "Bronze Age hut circles inside a walled enclosure on Hameldown.",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Grimspound_circle_4.jpg/1280px-Grimspound_circle_4.jpg",
    artist: "Herby talk thyme",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Grimspound_circle_4.jpg",
    id: "grimspound",
    square: "I15",
  },
  postbridge: {
    place: "Postbridge clapper bridge",
    caption: "Granite slabs crossing the East Dart, older than the road bridge beside it.",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/The_Clapper_Bridge%2C_Postbridge_-_geograph.org.uk_-_4546191.jpg/1280px-The_Clapper_Bridge%2C_Postbridge_-_geograph.org.uk_-_4546191.jpg",
    artist: "Neil Theasby",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    source: "https://commons.wikimedia.org/wiki/File:The_Clapper_Bridge,_Postbridge_-_geograph.org.uk_-_4546191.jpg",
    id: "postbridge",
    square: "K12",
  },
};
