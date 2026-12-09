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
			{
				label: 'Car Images API',
				href: 'https://carimagesapi.com/',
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

export const specGroups = [
	{
		title: 'Engine',
		fields: [
			{ key: 'engine', label: 'Configuration' },
			{ key: 'displacement', label: 'Displacement' },
			{ key: 'bore_stroke', label: 'Bore × stroke' },
			{ key: 'compression', label: 'Compression' },
			{ key: 'valves_per_cylinder', label: 'Valves per cylinder' },
			{ key: 'fuel_control', label: 'Valvetrain' },
			{ key: 'fuel_system', label: 'Fuel system' },
			{ key: 'cooling', label: 'Cooling' },
			{ key: 'lubrication', label: 'Lubrication' },
			{ key: 'ignition', label: 'Ignition' },
			{ key: 'starter', label: 'Starter' },
		],
	},
	{
		title: 'Performance',
		fields: [
			{ key: 'power', label: 'Power' },
			{ key: 'torque', label: 'Torque' },
			{ key: 'top_speed', label: 'Top speed' },
		],
	},
	{
		title: 'Drivetrain',
		fields: [
			{ key: 'gearbox', label: 'Gearbox' },
			{ key: 'transmission', label: 'Final drive' },
			{ key: 'clutch', label: 'Clutch' },
		],
	},
	{
		title: 'Chassis & suspension',
		fields: [
			{ key: 'frame', label: 'Frame' },
			{ key: 'front_suspension', label: 'Front suspension' },
			{ key: 'rear_suspension', label: 'Rear suspension' },
			{ key: 'front_wheel_travel', label: 'Front wheel travel' },
			{ key: 'rear_wheel_travel', label: 'Rear wheel travel' },
		],
	},
	{
		title: 'Brakes & tires',
		fields: [
			{ key: 'front_brakes', label: 'Front brakes' },
			{ key: 'rear_brakes', label: 'Rear brakes' },
			{ key: 'front_tire', label: 'Front tire' },
			{ key: 'rear_tire', label: 'Rear tire' },
		],
	},
	{
		title: 'Dimensions & weight',
		fields: [
			{ key: 'total_length', label: 'Length' },
			{ key: 'total_width', label: 'Width' },
			{ key: 'total_height', label: 'Height' },
			{ key: 'wheelbase', label: 'Wheelbase' },
			{ key: 'seat_height', label: 'Seat height' },
			{ key: 'ground_clearance', label: 'Ground clearance' },
			{ key: 'dry_weight', label: 'Dry weight' },
			{ key: 'total_weight', label: 'Wet weight' },
		],
	},
	{
		title: 'Fuel & emissions',
		fields: [
			{ key: 'fuel_capacity', label: 'Fuel capacity' },
			{ key: 'fuel_consumption', label: 'Fuel consumption' },
			{ key: 'emission', label: 'Emissions' },
		],
	},
] as const;

export const featuredModels = [
	{
		src: 'cb400n',
		href: 'honda_cb1100_2017',
	},
	{
		src: 'cbr650f',
		href: 'honda_cbr650r_2025',
	},
	{
		src: 'fxbb',
		href: 'harley-davidson_forty-eight_2021',
	},
	{
		src: 'r6',
		href: 'yamaha_yzf-r6_2022',
	},
	{
		src: 'vfr800',
		href: 'honda_cbf600_2009',
	},
];
