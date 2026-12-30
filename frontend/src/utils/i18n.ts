// Keep in sync with studio/i18n.ts.
export const LOCALES = ['en', 'es', 'pt-BR', 'pt'] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'
export const OTHER_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE)

export const LOCALE_NAMES: Record<Locale, string> = {
	en: 'English',
	es: 'Español',
	'pt-BR': 'Português (Brasil)',
	pt: 'Português',
}

export function localeSegment(locale: Locale) {
	return locale.toLowerCase()
}

export function localeFrom(value: unknown): Locale {
	const wanted = typeof value === 'string' ? value.toLowerCase() : ''
	return LOCALES.find((locale) => localeSegment(locale) === wanted) ?? DEFAULT_LOCALE
}

export function splitPath(pathname: string): {locale: Locale; path: string} {
	const [, first = '', ...rest] = pathname.split('/')
	const locale = localeFrom(first)
	if (locale === DEFAULT_LOCALE) return {locale, path: pathname || '/'}
	return {locale, path: `/${rest.join('/')}`}
}

export function localizePath(path: string, locale: Locale) {
	if (locale === DEFAULT_LOCALE) return path
	const prefix = `/${localeSegment(locale)}`
	if (path === '/') return prefix
	return /^\/[?#]/.test(path) ? `${prefix}${path.slice(1)}` : `${prefix}${path}`
}

export function fill(template: string, values: Record<string, string | number>) {
	return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))
}

// [Spanish, Brazilian Portuguese, European Portuguese when it differs]
const STRINGS: Record<string, [string, string, string?]> = {
	// Header and footer
	'Search by keyword': ['Buscar por palabra clave', 'Pesquisar por palavra-chave'],
	'Language': ['Idioma', 'Idioma'],
	'Open menu': ['Abrir menú', 'Abrir menu'],
	'Close menu': ['Cerrar menú', 'Fechar menu'],
	'Primary': ['Principal', 'Principal'],
	'Newsletter': ['Boletín', 'Newsletter'],
	'Subscribe': ['Suscribirse', 'Inscrever-se', 'Subscrever'],
	'Contact': ['Contacto', 'Contato', 'Contacto'],
	'Follow us': ['Síguenos', 'Siga-nos'],
	'Get the latest industry\nnews from MIC': [
		'Recibe las últimas noticias\nde la industria de MIC',
		'Receba as últimas notícias\ndo setor da MIC',
	],
	'Enter your email address to stay connected': [
		'Ingresa tu correo electrónico para mantenerte en contacto',
		'Digite seu e-mail para ficar por dentro',
		'Introduza o seu e-mail para se manter a par',
	],

	// Carousels and blocks
	'Pause slides': ['Pausar diapositivas', 'Pausar slides', 'Pausar diapositivos'],
	'Play slides': ['Reproducir diapositivas', 'Reproduzir slides', 'Reproduzir diapositivos'],
	'Hero slides': ['Diapositivas principales', 'Slides principais', 'Diapositivos principais'],
	'Previous product': ['Producto anterior', 'Produto anterior'],
	'Next product': ['Producto siguiente', 'Próximo produto', 'Produto seguinte'],
	'Learn More': ['Más información', 'Saiba mais'],
	'Manufacturers': ['Fabricantes', 'Fabricantes'],
	'Leadership': ['Liderazgo', 'Liderança'],
	'Go Back': ['Volver', 'Voltar'],

	// News
	'News': ['Noticias', 'Notícias'],
	'All': ['Todas', 'Todas'],
	'Filter by category': ['Filtrar por categoría', 'Filtrar por categoria'],
	'No news posts found.': ['No se encontraron noticias.', 'Nenhuma notícia encontrada.'],
	'News pagination': ['Paginación de noticias', 'Paginação de notícias'],
	'Prev': ['Ant.', 'Ant.'],
	'Previous': ['Anterior', 'Anterior'],
	'Next': ['Siguiente', 'Próxima', 'Seguinte'],
	'Page {page}': ['Página {page}', 'Página {page}'],
	'{n} post, page {page} of {count}': ['{n} noticia, página {page} de {count}', '{n} notícia, página {page} de {count}'],
	'{n} posts, page {page} of {count}': ['{n} noticias, página {page} de {count}', '{n} notícias, página {page} de {count}'],
	'Back to All News': ['Volver a todas las noticias', 'Voltar para todas as notícias', 'Voltar a todas as notícias'],
	'Share this article': ['Compartir este artículo', 'Compartilhar este artigo', 'Partilhar este artigo'],
	'Share on {network}': ['Compartir en {network}', 'Compartilhar no {network}', 'Partilhar no {network}'],
	'Copy link': ['Copiar enlace', 'Copiar link', 'Copiar ligação'],
	'Link copied': ['Enlace copiado', 'Link copiado', 'Ligação copiada'],
	'Could not copy link': ['No se pudo copiar el enlace', 'Não foi possível copiar o link', 'Não foi possível copiar a ligação'],

	// Search
	'Search': ['Búsqueda', 'Pesquisa'],
	'Turn on JavaScript in your browser to see search results.': [
		'Activa JavaScript en tu navegador para ver los resultados de búsqueda.',
		'Ative o JavaScript no seu navegador para ver os resultados da pesquisa.',
	],
	'Search Tips': ['Consejos de búsqueda', 'Dicas de pesquisa'],
	'Try broadening your search by using less or more general words.': [
		'Intenta ampliar tu búsqueda usando menos palabras o palabras más generales.',
		'Tente ampliar sua pesquisa usando menos palavras ou palavras mais gerais.',
		'Tente alargar a sua pesquisa usando menos palavras ou palavras mais gerais.',
	],
	'Double check that spelling is correct.': ['Verifica que la ortografía sea correcta.', 'Verifique se a ortografia está correta.'],
	'Search results pagination': ['Paginación de resultados de búsqueda', 'Paginação dos resultados da pesquisa'],
	'View this page': ['Ver esta página', 'Ver esta página'],
	'Enter a keyword in the search box to find pages.': [
		'Ingresa una palabra clave en el buscador para encontrar páginas.',
		'Digite uma palavra-chave na caixa de pesquisa para encontrar páginas.',
		'Introduza uma palavra-chave na caixa de pesquisa para encontrar páginas.',
	],
	'No results found for: {query}': ['No se encontraron resultados para: {query}', 'Nenhum resultado encontrado para: {query}'],
	'No results for {query}': ['Sin resultados para {query}', 'Nenhum resultado para {query}', 'Sem resultados para {query}'],
	'Search results for ‘{query}’': ['Resultados de búsqueda para ‘{query}’', 'Resultados da pesquisa para ‘{query}’'],
	'Search results for {query}': ['Resultados de búsqueda para {query}', 'Resultados da pesquisa para {query}'],
	'{n} result found': ['{n} resultado encontrado', '{n} resultado encontrado'],
	'{n} results found': ['{n} resultados encontrados', '{n} resultados encontrados'],

	// 404
	'Page not found': ['Página no encontrada', 'Página não encontrada'],
	'404 – Sorry, this page doesn’t exist': ['404 – Lo sentimos, esta página no existe', '404 – Desculpe, esta página não existe', '404 – Lamentamos, esta página não existe'],
	'Go to Home Page': ['Ir a la página de inicio', 'Ir para a página inicial'],
	'Contact Us': ['Contáctanos', 'Fale conosco', 'Contacte-nos'],

	// Contact form defaults
	'Contact form': ['Formulario de contacto', 'Formulário de contato', 'Formulário de contacto'],
	'First Name': ['Nombre', 'Nome'],
	'Enter First Name': ['Ingresa tu nombre', 'Digite seu nome', 'Introduza o seu nome'],
	'Last Name': ['Apellido', 'Sobrenome', 'Apelido'],
	'Enter Last Name': ['Ingresa tu apellido', 'Digite seu sobrenome', 'Introduza o seu apelido'],
	'Email': ['Correo electrónico', 'E-mail'],
	'Enter Email Address': ['Ingresa tu correo electrónico', 'Digite seu e-mail', 'Introduza o seu e-mail'],
	'Phone': ['Teléfono', 'Telefone'],
	'Enter Phone Number': ['Ingresa tu número de teléfono', 'Digite seu telefone', 'Introduza o seu telefone'],
	'Company': ['Empresa', 'Empresa'],
	'Enter Company Name': ['Ingresa el nombre de la empresa', 'Digite o nome da empresa', 'Introduza o nome da empresa'],
	'Region': ['Región', 'Região'],
	'Select your region': ['Selecciona tu región', 'Selecione sua região', 'Selecione a sua região'],
	'Message': ['Mensaje', 'Mensagem'],
	'Enter Message': ['Escribe tu mensaje', 'Digite sua mensagem', 'Escreva a sua mensagem'],
	'Submit': ['Enviar', 'Enviar'],
	'*By submitting, the data provided will be used to perform your request according to the': [
		'*Al enviar, los datos proporcionados se usarán para atender tu solicitud de acuerdo con la',
		'*Ao enviar, os dados fornecidos serão usados para atender à sua solicitação de acordo com a',
		'*Ao submeter, os dados fornecidos serão usados para tratar o seu pedido de acordo com a',
	],
	'Privacy Policy': ['Política de privacidad', 'Política de Privacidade'],
	'Thank you. We received your message and will be in touch shortly.': [
		'Gracias. Recibimos tu mensaje y nos pondremos en contacto pronto.',
		'Obrigado. Recebemos sua mensagem e entraremos em contato em breve.',
		'Obrigado. Recebemos a sua mensagem e entraremos em contacto em breve.',
	],
	'Something went wrong. Please try again.': ['Algo salió mal. Inténtalo de nuevo.', 'Algo deu errado. Tente novamente.', 'Ocorreu um erro. Tente novamente.'],
	'North America': ['América del Norte', 'América do Norte'],
	'Central America': ['América Central', 'América Central'],
	'Caribbean': ['Caribe', 'Caribe', 'Caraíbas'],
	'South America': ['América del Sur', 'América do Sul'],
	'Europe': ['Europa', 'Europa'],
	'Africa': ['África', 'África'],
	'Other': ['Otra', 'Outra'],
}

// Translates built-in interface text. Anything else is returned unchanged.
export function translate(locale: Locale, value: string, values?: Record<string, string | number>) {
	const entry = Object.hasOwn(STRINGS, value) ? STRINGS[value] : undefined
	let out = value
	if (entry && locale === 'es') out = entry[0]
	else if (entry && locale === 'pt-BR') out = entry[1]
	else if (entry && locale === 'pt') out = entry[2] ?? entry[1]
	return values ? fill(out, values) : out
}

export function translator(locale: Locale) {
	return (value: string, values?: Record<string, string | number>) => translate(locale, value, values)
}

// Serialized strings for client scripts.
export function clientStrings<K extends string>(locale: Locale, keys: K[]) {
	return JSON.stringify(Object.fromEntries(keys.map((key) => [key, translate(locale, key)])))
}
