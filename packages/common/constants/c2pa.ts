import { C2PA_WEB_VERSION } from './c2pa-version.js'

// Generated from the installed package so the WASM always matches c2pa-web's integrity check
export { C2PA_WEB_VERSION }
export const C2PA_WEB_WASM_CDN_URL = `https://cdn.jsdelivr.net/npm/@contentauth/c2pa-web@${C2PA_WEB_VERSION}/dist/resources/c2pa_bg.wasm`
export const C2PA_CREATED_IPTC = [
	"http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"
]
export const C2PA_ACTIONS = {
	CREATED: 'c2pa.created',
	OPENED: 'c2pa.opened',
	PUBLISHED: 'c2pa.published',
	REDACTED: 'c2pa.redacted',
	WATERMARKED: 'c2pa.watermarked',
	EDITED_METADATA: 'c2pa.edited.metadata',
	TRANSCODED: 'c2pa.transcoded',
	REPACKAGED: 'c2pa.repackaged',
	RESIZED: 'c2pa.resized',
} as const
export const C2PA_INGREDIENT_RELATIONSHIPS = {
	PARENT_OF: 'parentOf',
} as const
// SDKs that add themselves to claim_generator after the generator (i.e. Z6_3_Ver.C2.01 c2pa-rs/0.48.2)
export const C2PA_SDK_PATTERN = /c2pa[^/\s]*\/\S+$/i
// Keys of EXIF assertion values, from first to last checked, as cameras use different XMP namespaces (i.e. Nikon's tiff:Model)
export const C2PA_EXIF_KEYS = {
	MAKE: ['exif:Make', 'tiff:Make'],
	MODEL: ['exif:Model', 'tiff:Model'],
	ARTIST: ['exif:Artist', 'tiff:Artist'],
	DATE_TIME_ORIGINAL: ['exif:DateTimeOriginal'],
	OFFSET_TIME_ORIGINAL: ['exif:OffsetTimeOriginal', 'exifEX:OffsetTimeOriginal'],
	GPS_LATITUDE: ['exif:GPSLatitude'],
	GPS_LATITUDE_REF: ['exif:GPSLatitudeRef'],
	GPS_LONGITUDE: ['exif:GPSLongitude'],
	GPS_LONGITUDE_REF: ['exif:GPSLongitudeRef'],
} as const
