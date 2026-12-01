import { marked } from 'marked'
import DOMPurify from 'dompurify'

// Don't allow DOMPurify outside of the browser
if(typeof window !== 'undefined') {
	// Add hooks to DOMPurify
	DOMPurify.addHook('afterSanitizeAttributes', node => {
		// If anchor tag, open links in new tab
		if(node.tagName === 'A') {
			node.setAttribute('target', '_blank')
			node.setAttribute('rel', 'noopener noreferrer')
		}
	})
}

/**
 * Strips a paragraph tags from single lines
 * @function
 * @param {string} html - HTML string
 * @return {string} - HTML string
 */
const unwrapSingleParagraph = (html: string): string => {
	const trimmed = html.trim()
	const paragraphCount = (trimmed.match(/<p>/g) || []).length
	const match = paragraphCount === 1 && trimmed.match(/^<p>([\s\S]*)<\/p>$/)
	return match ? match[1] : html
}

/**
 * Converts markup (Markdown or HTML) to sanitized, safe HTML
 * @function
 * @param {string} content - Markdown or HTML content
 * @return {string} - Sanitized HTML string
 */
export const convertMarkupToSafeHtml = (content: string | null | undefined): string => {
	if(!content) return ''
	// Don't allow DOMPurify outside of the browser, return empty if serverside
	// Where it isn't supported it returns its input unsanitized, so return empty there too
	if(typeof window === 'undefined' || !DOMPurify.isSupported) return ''
	try {
		return DOMPurify.sanitize(unwrapSingleParagraph(marked.parse(content, { async: false })))
	} catch (error) {
		console.error(error)
		return ''
	}
}

const TEXT_ENTITIES: Record<string, string> = { lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: '\u00a0', amp: '&' }

/**
 * Converts markup (Markdown or HTML) to plain text, shown when safe HTML isn't available (server rendering, or a failed conversion)
 * The result isn't sanitized, so only render it as text and never as HTML
 * @function
 * @param {string} content - Markdown or HTML content
 * @return {string} - Plain text
 */
export const convertMarkupToText = (content: string | null | undefined): string => {
	if(!content) return ''
	try {
		return marked.parse(content, { async: false })
			.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->/gi, '')
			.replace(/<br\s*\/?>/gi, ' ')
			.replace(/<\/?[a-z][^>]*>/gi, '')
			.replace(/&(lt|gt|quot|#39|nbsp|amp);/g, (_match, entity: string) => TEXT_ENTITIES[entity])
			.trim()
	} catch {
		return String(content)
	}
}
