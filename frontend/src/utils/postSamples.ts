import cardImage from '../assets/post/sample-card.jpg'
import featuredImage from '../assets/post/sample-featured.jpg'
import type {PostCategory, PostSummary} from './content'
import type {RawRichBlock} from './richText'

// Placeholder content shown until the first post is published in Sanity.
const categories: PostCategory[] = ['Company News', 'Press Releases', 'Events'].map((title) => {
	const slug = title.toLowerCase().replace(/\s+/g, '-')
	return {key: slug, title, slug}
})

const paragraph = (text: string): RawRichBlock => ({_type: 'block', style: 'normal', children: [{text}]})

export const sampleBody: RawRichBlock[] = [
	paragraph('MIAMI, FL — October 22, 2025 — Micro Informatica, a leading distributor of advanced technology solutions and the largest authorized distributor of AMD products in Latin America, is proud to announce that it has joined Brevan Electronics, a global leader in electronic components distribution headquartered in Nashua, New Hampshire.'),
	paragraph('This strategic partnership marks an exciting new chapter for Micro Informatica, expanding its global reach and enabling continued growth through Brevan’s financial strength, international network, and robust supply chain.'),
	paragraph('As part of Brevan’s global family, Micro Informatica will continue operating as an independent subsidiary, maintaining its management team, operations, and long-standing dedication to customers and partners throughout Latin America and the United States.'),
	paragraph('“Micro Informatica’s leadership as the largest AMD distributor in Latin America aligns perfectly with Brevan’s mission to connect customers to world-class technology and supply solutions,” said Aaron Dufoe, President of Brevan Electronics. “Together, we’re building a stronger, more agile global network to meet the evolving needs of our customers.”'),
	paragraph(''),
	paragraph('About Brevan Electronics'),
	paragraph('With over 40 years of experience, Brevan Electronics is a global distributor of electronic components serving OEMs, industrial, computing, and technology customers worldwide. Known for its vast inventory, sourcing expertise, and customer-first approach, Brevan is committed to delivering high-quality electronic solutions across both established and emerging markets. The company is privately held and headquartered in Nashua, New Hampshire.'),
	{
		_type: 'block',
		style: 'normal',
		markDefs: [{_key: 'brevan', _type: 'link', href: 'https://www.brevan.com/', openInNewTab: true}],
		children: [{text: 'Visit '}, {text: 'www.brevan.com', marks: ['brevan']}, {text: ' to learn more.'}],
	},
]

const base = {date: '2027-06-11', dateLabel: '06/11/2027'}

export const sampleFeatured: PostSummary = {
	...base,
	key: 'sample-featured',
	title: 'Micro Informatica Joins Brevan Electronics',
	slug: 'micro-informatica-joins-brevan-electronics',
	href: '/news/micro-informatica-joins-brevan-electronics',
	category: categories[0],
	imageUrl: featuredImage.src,
	imageAlt: 'Micro Informatica and Brevan Electronics',
	imagePosition: '50% 35%',
	excerpt:
		'Falcon Electronics is proud to be recognized on two distinguished industry lists for 2025—earning the #28 spot on Electronics Sourcing’s Top 50 Global Distributors and the #3 position on Supply Chain Connect’s list of...',
}

export const samplePosts: PostSummary[] = Array.from({length: 36}, (_, index) => ({
	...base,
	key: `sample-${index}`,
	title: 'Micro Informatica Strengthens Global Growth Strategy with Appointment of Tony Fernandez‑Stoll',
	slug: 'appointment-of-tony-fernandez-stoll',
	href: '/news/appointment-of-tony-fernandez-stoll',
	category: categories[index % categories.length],
	imageUrl: cardImage.src,
	imageAlt: 'Welcome Tony Fernandez-Stoll',
	imagePosition: '50% 55%',
	excerpt: '',
}))
