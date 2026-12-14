import C2PA_TRUST_LIST from './c2pa/index.js'
import C2PA_TSA_TRUST_LIST from './c2pa-tsa/index.js'
import C2PA_INTERIM_TRUST_LIST from './c2pa-interim/index.js'
import C2PA_INTERIM_ALLOWED_LIST from './c2pa-interim-allowed/index.js'
import SONY_TRUST_LIST from './sony/index.js'
import IPTC_TRUST_LIST from './iptc/index.js'
import MOZILLA_SMIME_TRUST_LIST from './mozilla-smime/index.js'
import CAI_TRUST_CONFIG from './cai-store/index.js'
import CAWG_TRUST_CONFIG from './cawg-store/index.js'
export {
	C2PA_TRUST_LIST,
	C2PA_TSA_TRUST_LIST,
	C2PA_INTERIM_TRUST_LIST,
	C2PA_INTERIM_ALLOWED_LIST,
	SONY_TRUST_LIST,
	IPTC_TRUST_LIST,
	MOZILLA_SMIME_TRUST_LIST,
	CAI_TRUST_CONFIG,
	CAWG_TRUST_CONFIG
}
export const TRUST_LISTS = {
	'c2pa': C2PA_TRUST_LIST,
	'c2pa-tsa': C2PA_TSA_TRUST_LIST,
	'c2pa-interim': C2PA_INTERIM_TRUST_LIST,
	'c2pa-interim-allowed': C2PA_INTERIM_ALLOWED_LIST,
	'sony': SONY_TRUST_LIST,
	'iptc': IPTC_TRUST_LIST,
	'mozilla-smime': MOZILLA_SMIME_TRUST_LIST,
	'cai-store': CAI_TRUST_CONFIG,
	'cawg-store': CAWG_TRUST_CONFIG
}
export default TRUST_LISTS