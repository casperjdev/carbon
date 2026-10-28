export const mainstreamMakes = [
	'KAWASAKI',
	'YAMAHA',
	'HONDA',
	'DUCATI',
	'HARLEY-DAVIDSON',
	'SUZUKI',
	'BMW',
	'KTM',
	'TRIUMPH',
	'ROYAL ENFIELD',
	'APRILIA',
	'PIAGGIO',
	'MORGAN',
	'CFMOTO',
	'BENELLI',
];

export const sidebarMenus = [
	{
		name: 'brands',
		slug: 'make',
	},
	{
		name: 'types',
		slug: 'type',
	},
	{
		name: 'years',
		slug: 'year',
	},
] as const;
export const sidebarLinks = ['compare'];
export const sidebarProtectedLinks = ['home', 'account'];

export const footerMenus = [
	{
		title: 'Quick Links',
		items: [
			{
				label: 'Home',
				href: '/home',
			},
			{
				label: 'Browse',
				href: '/browse',
			},
			{
				label: 'Compare',
				href: '/compare',
			},
			{
				label: 'Account',
				href: '/account',
			},
		],
	},
	{
		title: 'API References',
		items: [
			{
				label: 'NHTSA vPIC',
				href: 'https://vpic.nhtsa.dot.gov/api/',
			},
			{
				label: 'API Ninjas',
				href: 'https://api-ninjas.com/api/motorcycles',
			},
		],
	},
	{
		title: 'Inquiries & Contact',
		items: [
			{
				label: 'support.carbon@gmail.com',
				href: null,
			},
			{
				label: 'Warsaw, Poland',
				href: null,
			},
		],
	},
];
