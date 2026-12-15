<script lang="ts">
    import { classNames } from 'syw-common/helpers/ui'
    import { getVerifyUrl } from 'syw-common/helpers/data'
    import { VERIFY_BASE_URL } from 'syw-common/constants/ui'
    import { getI18nContext } from '$lib/store/i18n.js'
    import { getDataContext } from '$lib/store/data.js'

	const {
		locale,
		getText,
	} = getI18nContext()
	const { src } = getDataContext();

	const verifyUrl = $derived(getVerifyUrl($src ?? ''))
</script>

<div
	class={classNames('ProvenanceVerify')}
	data-syw-link='verify'
>
	{getText($locale, 'verify', 'pre')}
	<a
		href={verifyUrl}
		target='_blank'
		rel='noopener noreferrer'
	>
		{VERIFY_BASE_URL}
	</a>
</div>