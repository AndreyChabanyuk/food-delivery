import { TasteProfile, type PrismaClient } from '@prisma/client';

type IngredientSeed = { name: string; canRemove: boolean };
type DishSeed = {
  name: string;
  description: string;
  price: number;
  grams: number;
  ingredients?: IngredientSeed[];
};
type MenuSectionSeed = {
  name: string;
  image: string;
  globalCategorySlug?: string;
  variantName?: string;
  taste: TasteProfile;
  nutritionPer100g: [protein: number, fat: number, carbs: number];
  target: number;
  dishes: DishSeed[];
};
type RestaurantMenuSeed = {
  restaurantSlug: string;
  sections: MenuSectionSeed[];
};

const image = {
  rolls: '/images/home/philadelphia-rolls.webp',
  hot: '/images/categories/HotEat.png',
  burger: '/images/categories/Burgers.png',
  sides: '/images/home/french-fries.webp',
  salad: '/images/home/caesar-salad.webp',
  dessert: '/images/categories/Deserts.png',
  drink: '/images/categories/icons/drinks.svg',
};

const removableBurgerIngredients = (
  protein: string,
  sauce: string,
): IngredientSeed[] => [
  { name: 'Булочка', canRemove: false },
  { name: protein, canRemove: false },
  { name: 'Сыр', canRemove: true },
  { name: 'Салат', canRemove: true },
  { name: 'Огурцы', canRemove: true },
  { name: sauce, canRemove: true },
];

const menuSeeds: RestaurantMenuSeed[] = [
  {
    restaurantSlug: 'tanuki',
    sections: [
      {
        name: 'Роллы',
        image: image.rolls,
        globalCategorySlug: 'rolls',
        variantName: '6 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [8, 7, 25],
        target: 10,
        dishes: [
          {
            name: 'Филадельфия',
            description: 'Лосось, сливочный сыр, огурец, рис и нори.',
            price: 690,
            grams: 210,
          },
          {
            name: 'Калифорния',
            description: 'Краб-микс, авокадо, огурец, масаго, рис и нори.',
            price: 620,
            grams: 205,
          },
          {
            name: 'Тануки',
            description:
              'Креветка, краб-микс, гуакамоле, сливочный сыр и хрустящий огурец.',
            price: 790,
            grams: 197,
            ingredients: [
              { name: 'Рис', canRemove: false },
              { name: 'Нори', canRemove: false },
              { name: 'Креветка', canRemove: false },
              { name: 'Краб-микс', canRemove: false },
              { name: 'Гуакамоле', canRemove: true },
              { name: 'Сливочный сыр', canRemove: true },
              { name: 'Огурец', canRemove: true },
            ],
          },
          {
            name: 'Даку',
            description:
              'Жареный угорь, огурец, авокадо, сливочный сыр, тобико и соусы.',
            price: 740,
            grams: 190,
          },
          {
            name: 'Креветка Васаби',
            description:
              'Креветка, огурец, авокадо, салат айсберг, миндаль и васаби-соус.',
            price: 720,
            grams: 190,
          },
          {
            name: 'Карамельный угорь',
            description:
              'Угорь, лосось, авокадо, сливочный сыр, кунжут и соус унаги.',
            price: 760,
            grams: 205,
          },
          {
            name: 'Аригато',
            description:
              'Ролл с креветкой, авокадо, огурцом и фирменным соусом.',
            price: 680,
            grams: 200,
          },
          {
            name: 'Унаги Торуфу',
            description:
              'Угорь, шиитаке, огурец, сурими и соусы унаги и спайси.',
            price: 730,
            grams: 190,
          },
          {
            name: 'Запечённый лосось',
            description: 'Лосось, сливочный сыр, рис и запечённая шапочка.',
            price: 710,
            grams: 200,
          },
          {
            name: 'Ролл с креветкой',
            description: 'Креветка, сливочный сыр, огурец, рис и нори.',
            price: 650,
            grams: 190,
          },
        ],
      },
      {
        name: 'Суши и гунканы',
        image: image.rolls,
        variantName: '1 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 5, 24],
        target: 6,
        dishes: [
          {
            name: 'Суши с лососем',
            description: 'Лосось и рис.',
            price: 190,
            grams: 35,
          },
          {
            name: 'Суши с тунцом',
            description: 'Тунец и рис.',
            price: 190,
            grams: 35,
          },
          {
            name: 'Суши с угрём',
            description: 'Угорь, рис и соус унаги.',
            price: 210,
            grams: 38,
          },
          {
            name: 'Суши с креветкой',
            description: 'Креветка и рис.',
            price: 190,
            grams: 35,
          },
          {
            name: 'Гункан Лосось спайси',
            description: 'Лосось, рис, нори и острый соус.',
            price: 220,
            grams: 42,
          },
          {
            name: 'Гункан Креветка спайси',
            description: 'Креветка, рис, нори и острый соус.',
            price: 220,
            grams: 42,
          },
        ],
      },
      {
        name: 'Супы',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [7, 6, 9],
        target: 6,
        dishes: [
          {
            name: 'Тануки-ям',
            description:
              'Креветки и морепродукты в кокосовом бульоне с грибами; подаётся с рисом.',
            price: 690,
            grams: 420,
          },
          {
            name: 'Рамен с курицей',
            description:
              'Курица, яичная лапша, яйцо, овощи и бульон мисо-рамен.',
            price: 590,
            grams: 400,
          },
          {
            name: 'Рамен с креветками',
            description:
              'Креветки, лапша, яйцо, шпинат и ростки сои в бульоне.',
            price: 690,
            grams: 370,
          },
          {
            name: 'Рамен с угрём',
            description:
              'Угорь, стеклянная лапша, грибы и яйцо в насыщенном бульоне.',
            price: 680,
            grams: 360,
          },
          {
            name: 'Том-кха с курицей',
            description: 'Курица, грибы и рис в кокосовом супе том-кха.',
            price: 620,
            grams: 380,
          },
          {
            name: 'Мисо-суп с креветкой',
            description: 'Креветка, тофу, вакаме и зелёный лук в мисо-бульоне.',
            price: 490,
            grams: 300,
          },
        ],
      },
      {
        name: 'Горячее',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [9, 8, 20],
        target: 6,
        dishes: [
          {
            name: 'Курица терияки',
            description: 'Курица с рисом и соусом терияки.',
            price: 620,
            grams: 320,
          },
          {
            name: 'Гречневая лапша с овощами',
            description: 'Гречневая лапша, овощи и соус терияки.',
            price: 560,
            grams: 280,
          },
          {
            name: 'Лапша с курицей',
            description: 'Яичная лапша с курицей и овощами.',
            price: 620,
            grams: 300,
          },
          {
            name: 'Тяхан с курицей',
            description: 'Обжаренный рис с курицей, яйцом и овощами.',
            price: 590,
            grams: 300,
          },
          {
            name: 'Тяхан с морепродуктами',
            description: 'Обжаренный рис с креветками и морепродуктами.',
            price: 720,
            grams: 300,
          },
          {
            name: 'Гёдза с курицей и овощами',
            description: 'Японские пельмени с курицей и овощами.',
            price: 520,
            grams: 180,
          },
        ],
      },
      {
        name: 'Салаты и закуски',
        image: image.salad,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [8, 12, 12],
        target: 6,
        dishes: [
          {
            name: 'Цезарь с курицей',
            description:
              'Курица, салат романо и айсберг, пармезан, яйцо, гренки и соус цезарь.',
            price: 690,
            grams: 240,
          },
          {
            name: 'Цезарь с креветками',
            description:
              'Креветки, салат, пармезан, яйцо, гренки и соус цезарь.',
            price: 760,
            grams: 230,
          },
          {
            name: 'Чука с ореховым соусом',
            description: 'Водоросли чука, ореховый соус и кунжут.',
            price: 490,
            grams: 160,
          },
          {
            name: 'Гёдза с курицей',
            description: 'Обжаренные японские пельмени с курицей.',
            price: 520,
            grams: 180,
          },
          {
            name: 'Спринг-ролл с креветкой',
            description: 'Креветка, овощи и сливочный соус в рисовой бумаге.',
            price: 620,
            grams: 190,
          },
          {
            name: 'Баклажаны и томаты',
            description:
              'Хрустящие баклажаны, томаты, кинза, красный лук и фирменный соус.',
            price: 590,
            grams: 200,
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        target: 6,
        dishes: [
          {
            name: 'Моти манго',
            description: 'Рисовое тесто с нежной начинкой манго.',
            price: 290,
            grams: 90,
          },
          {
            name: 'Моти клубника',
            description: 'Рисовое тесто с клубничной начинкой.',
            price: 290,
            grams: 90,
          },
          {
            name: 'Моти шоколад',
            description: 'Рисовое тесто с шоколадной начинкой.',
            price: 290,
            grams: 90,
          },
          {
            name: 'Чизкейк Нью-Йорк',
            description: 'Классический сливочный чизкейк.',
            price: 390,
            grams: 120,
          },
          {
            name: 'Шоколадный фондан',
            description: 'Тёплый шоколадный десерт с жидкой серединой.',
            price: 420,
            grams: 130,
          },
          {
            name: 'Сладкий ролл с фруктами',
            description: 'Сладкий ролл с фруктами и сливочной начинкой.',
            price: 450,
            grams: 180,
          },
        ],
      },
    ],
  },
  {
    restaurantSlug: 'sushi-wok',
    sections: [
      {
        name: 'Роллы',
        image: image.rolls,
        globalCategorySlug: 'rolls',
        variantName: '8 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [8, 6, 25],
        target: 6,
        dishes: [
          {
            name: 'Филадельфия',
            description: 'Лосось, сливочный сыр, огурец, рис и нори.',
            price: 590,
            grams: 242,
          },
          {
            name: 'Калифорния',
            description: 'Краб-крем, авокадо, огурец и масаго.',
            price: 490,
            grams: 207,
          },
          {
            name: 'Яки лосось',
            description:
              'Лосось терияки, сливочный сыр, омлет, соусы и кунжут.',
            price: 520,
            grams: 196,
          },
          {
            name: 'Чикен масага',
            description:
              'Цыплёнок, сливочный сыр, огурец, масаго и медовый соус.',
            price: 470,
            grams: 202,
          },
          {
            name: 'Мияги',
            description:
              'Лосось терияки, авокадо, сливочный сыр, кунжут и соусы.',
            price: 520,
            grams: 196,
          },
          {
            name: 'Цезарь ролл',
            description: 'Цыплёнок, айсберг, томаты черри и соус цезарь.',
            price: 450,
            grams: 212,
          },
        ],
      },
      {
        name: 'Запечённые роллы',
        image: image.rolls,
        variantName: '8 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [9, 9, 24],
        target: 6,
        dishes: [
          {
            name: 'Запечённая Филадельфия',
            description: 'Лосось, сливочный сыр, рис и запечённый соус.',
            price: 620,
            grams: 240,
          },
          {
            name: 'Запечённый с крабом',
            description: 'Краб-крем, огурец, рис и сырная шапочка.',
            price: 490,
            grams: 230,
          },
          {
            name: 'Запечённый с креветкой',
            description: 'Креветка, сливочный сыр, рис и соус спайси.',
            price: 560,
            grams: 230,
          },
          {
            name: 'Запечённый с угрём',
            description: 'Угорь, огурец, рис и соус унаги.',
            price: 590,
            grams: 230,
          },
          {
            name: 'Запечённый Цезарь',
            description: 'Цыплёнок, айсберг, рис и соус цезарь.',
            price: 470,
            grams: 220,
          },
          {
            name: 'Запечённый с лососем',
            description: 'Лосось, сливочный сыр, рис и нежный запечённый соус.',
            price: 590,
            grams: 230,
          },
        ],
      },
      {
        name: 'WOK',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [8, 7, 22],
        target: 6,
        dishes: [
          {
            name: 'ВОК Классический',
            description: 'Цыплёнок, удон, грибы и овощи в соусе терияки.',
            price: 490,
            grams: 415,
          },
          {
            name: 'ВОК Фунчоза терияки',
            description: 'Фунчоза, цыплёнок, шиитаке, овощи и соус терияки.',
            price: 520,
            grams: 390,
          },
          {
            name: 'ВОК Фунчоза в сливочном соусе',
            description: 'Фунчоза, цыплёнок, шиитаке и сливочный соус.',
            price: 520,
            grams: 370,
          },
          {
            name: 'ВОК Морской',
            description: 'Удон, креветки, лосось, овощи и сливочный соус.',
            price: 640,
            grams: 310,
          },
          {
            name: 'ВОК Тайская креветка',
            description: 'Креветки, цыплёнок, рис и овощи в остром соусе.',
            price: 590,
            grams: 370,
          },
          {
            name: 'Рис с цыплёнком по-китайски',
            description: 'Рис, цыплёнок, яйцо, чеснок и соевый соус.',
            price: 490,
            grams: 440,
          },
        ],
      },
      {
        name: 'Супы',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 5, 9],
        target: 6,
        dishes: [
          {
            name: 'Том ям с цыплёнком',
            description: 'Цыплёнок, грибы и томаты черри в супе том ям.',
            price: 520,
            grams: 360,
          },
          {
            name: 'Том ям с креветками',
            description:
              'Креветки, грибы, томаты черри и кокосовый бульон том ям.',
            price: 590,
            grams: 360,
          },
          {
            name: 'Кимчи суп',
            description: 'Мисо-бульон, яйцо, тофу, вакаме и кимчи.',
            price: 390,
            grams: 310,
          },
          {
            name: 'Сливочный суп с лососем',
            description: 'Лосось, рис, вакаме и сливочный мисо-бульон.',
            price: 490,
            grams: 310,
          },
          {
            name: 'Куриный суп',
            description: 'Куриный бульон, цыплёнок, рис и зелёный лук.',
            price: 350,
            grams: 300,
          },
          {
            name: 'Мисо суп',
            description: 'Мисо-бульон, тофу, вакаме и зелёный лук.',
            price: 320,
            grams: 310,
          },
        ],
      },
      {
        name: 'Салаты и закуски',
        image: image.salad,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [7, 10, 12],
        target: 6,
        dishes: [
          {
            name: 'Витаминный салат',
            description:
              'Капуста, морковь, кунжут и лёгкая азиатская заправка.',
            price: 290,
            grams: 200,
          },
          {
            name: 'Салат Чука',
            description: 'Водоросли чука, лимон, кунжут и ореховый соус.',
            price: 390,
            grams: 152,
          },
          {
            name: 'Салат Цезарь с цыплёнком',
            description: 'Салат, цыплёнок, томаты, сыр и соус цезарь.',
            price: 490,
            grams: 220,
          },
          {
            name: 'Гёдза с курицей и овощами',
            description: 'Японские пельмени с цыплёнком и овощами.',
            price: 430,
            grams: 180,
          },
          {
            name: 'Креветки темпура',
            description: 'Креветки в лёгкой хрустящей панировке.',
            price: 590,
            grams: 180,
          },
          {
            name: 'Спринг-ролл с крабом',
            description: 'Краб-крем, огурец, салат айсберг и спайси-соус.',
            price: 450,
            grams: 200,
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        target: 6,
        dishes: [
          {
            name: 'Моти манго',
            description: 'Японский рисовый десерт с начинкой манго.',
            price: 290,
            grams: 90,
          },
          {
            name: 'Моти клубника',
            description: 'Японский рисовый десерт с клубничной начинкой.',
            price: 290,
            grams: 90,
          },
          {
            name: 'Чизкейк',
            description: 'Сливочный чизкейк с песочной основой.',
            price: 390,
            grams: 120,
          },
          {
            name: 'Шоколадный ролл',
            description: 'Сладкий ролл с шоколадной начинкой.',
            price: 350,
            grams: 150,
          },
          {
            name: 'Пирожок с вишней',
            description: 'Слоёный пирожок с вишнёвой начинкой.',
            price: 190,
            grams: 100,
          },
          {
            name: 'Молочный десерт',
            description: 'Нежный сливочный десерт с ягодным топпингом.',
            price: 320,
            grams: 130,
          },
        ],
      },
    ],
  },
  {
    restaurantSlug: 'burger-king',
    sections: [
      {
        name: 'Бургеры и картофель',
        image: image.burger,
        globalCategorySlug: 'burgers',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 14, 22],
        target: 6,
        dishes: [
          {
            name: 'Воппер',
            description:
              'Говяжья котлета на огне, томат, салат, огурцы, лук и майонез.',
            price: 429,
            grams: 270,
            ingredients: removableBurgerIngredients(
              'Говяжья котлета на огне',
              'Майонез',
            ),
          },
          {
            name: 'Воппер с сыром',
            description: 'Воппер с двумя ломтиками плавленого сыра.',
            price: 469,
            grams: 290,
            ingredients: removableBurgerIngredients(
              'Говяжья котлета на огне',
              'Майонез',
            ),
          },
          {
            name: 'Двойной Воппер',
            description: 'Две говяжьи котлеты на огне, свежие овощи и соус.',
            price: 549,
            grams: 360,
            ingredients: removableBurgerIngredients(
              'Две говяжьи котлеты на огне',
              'Майонез',
            ),
          },
          {
            name: 'Тройной Воппер',
            description: 'Три говяжьи котлеты на огне, овощи и соус.',
            price: 649,
            grams: 450,
          },
          {
            name: 'Чизбургер',
            description: 'Говяжья котлета, сыр, лук, огурцы, кетчуп и горчица.',
            price: 189,
            grams: 150,
          },
          {
            name: 'Биг Кинг',
            description: 'Две говяжьи котлеты, сыр, салат и фирменный соус.',
            price: 379,
            grams: 220,
          },
        ],
      },
      {
        name: 'Картофель и закуски',
        image: image.sides,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [7, 14, 30],
        target: 6,
        dishes: [
          {
            name: 'Кинг Фри',
            description: 'Картофель фри с хрустящей корочкой.',
            price: 159,
            grams: 120,
          },
          {
            name: 'Картофель деревенский',
            description: 'Картофельные дольки с пряностями.',
            price: 219,
            grams: 150,
          },
          {
            name: 'Наггетсы',
            description: 'Куриные наггетсы в хрустящей панировке.',
            price: 189,
            grams: 150,
          },
          {
            name: 'Крылышки',
            description: 'Куриные крылышки с пряной панировкой.',
            price: 449,
            grams: 250,
          },
          {
            name: 'Луковые кольца',
            description: 'Луковые кольца в хрустящей панировке.',
            price: 219,
            grams: 130,
          },
          {
            name: 'Сырные медальоны',
            description: 'Сырные медальоны в золотистой панировке.',
            price: 229,
            grams: 120,
          },
        ],
      },
      {
        name: 'Курица и рыба',
        image: image.burger,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 20],
        target: 6,
        dishes: [
          {
            name: 'Куриный Воппер',
            description: 'Куриная котлета, свежие овощи и фирменный соус.',
            price: 359,
            grams: 260,
          },
          {
            name: 'Острый Куриный Воппер',
            description: 'Куриная котлета, овощи и острый соус.',
            price: 369,
            grams: 265,
          },
          {
            name: 'Куриный Воппер с сыром',
            description: 'Куриная котлета, плавленый сыр, овощи и соус.',
            price: 399,
            grams: 280,
          },
          {
            name: 'Фиш Бургер',
            description:
              'Рыбное филе в панировке, салат и соус на картофельной булочке.',
            price: 299,
            grams: 190,
          },
          {
            name: 'Фиш Ролл',
            description: 'Рыбное филе, овощи и соус в пшеничной тортилье.',
            price: 319,
            grams: 210,
          },
          {
            name: 'Стрипсы',
            description: 'Куриное филе в хрустящей панировке.',
            price: 399,
            grams: 200,
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        target: 6,
        dishes: [
          {
            name: 'Пирожок с вишней',
            description: 'Хрустящий пирожок с вишнёвой начинкой.',
            price: 165,
            grams: 100,
          },
          {
            name: 'Пирожок малина со сливками',
            description: 'Пирожок с малиновой начинкой и сливочным вкусом.',
            price: 170,
            grams: 100,
          },
          {
            name: 'Сандэй',
            description: 'Мягкое мороженое с топпингом.',
            price: 220,
            grams: 150,
          },
          {
            name: 'Горячий брауни',
            description: 'Шоколадный десерт с насыщенным какао-вкусом.',
            price: 185,
            grams: 100,
          },
          {
            name: 'Рожок',
            description: 'Ванильное мягкое мороженое в вафельном рожке.',
            price: 70,
            grams: 90,
          },
          {
            name: 'Милкшейк шоколадный',
            description: 'Молочный коктейль с шоколадным вкусом.',
            price: 185,
            grams: 300,
          },
        ],
      },
      {
        name: 'Напитки',
        image: image.drink,
        globalCategorySlug: 'drinks',
        variantName: '0,4 л',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [0, 0, 10],
        target: 6,
        dishes: [
          {
            name: 'Кола',
            description: 'Газированный напиток со вкусом колы.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Кола без сахара',
            description: 'Газированный напиток со вкусом колы без сахара.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Спрайт',
            description: 'Лимонно-лаймовый газированный напиток.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Фанта',
            description: 'Газированный напиток со вкусом апельсина.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Морс ягодный',
            description: 'Охлаждённый ягодный морс.',
            price: 139,
            grams: 300,
          },
          {
            name: 'Вода без газа',
            description: 'Питьевая негазированная вода.',
            price: 119,
            grams: 500,
          },
        ],
      },
    ],
  },
  {
    restaurantSlug: 'rostics',
    sections: [
      {
        name: 'Бургеры и картофель',
        image: image.burger,
        globalCategorySlug: 'burgers',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 21],
        target: 6,
        dishes: [
          {
            name: 'Шефбургер',
            description: 'Куриная котлета в панировке, овощи и фирменный соус.',
            price: 349,
            grams: 220,
            ingredients: removableBurgerIngredients(
              'Куриная котлета в панировке',
              'Фирменный соус',
            ),
          },
          {
            name: 'Шефбургер Де Люкс',
            description: 'Куриная котлета, сыр, салат, томаты и соус.',
            price: 399,
            grams: 260,
          },
          {
            name: 'Чизбургер',
            description: 'Куриная котлета, сыр и соус в мягкой булочке.',
            price: 219,
            grams: 170,
          },
          {
            name: 'Биг Маэстро',
            description: 'Большой бургер с курицей, сыром, овощами и соусом.',
            price: 429,
            grams: 280,
          },
          {
            name: 'Маэстро Чиз Бургер',
            description: 'Курица в панировке, сыр и свежие овощи.',
            price: 399,
            grams: 250,
          },
          {
            name: 'Маэстро Веджи Бургер',
            description: 'Растительная котлета, овощи и соус.',
            price: 379,
            grams: 230,
          },
        ],
      },
      {
        name: 'Курица и баскеты',
        image: image.hot,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [17, 13, 12],
        target: 6,
        dishes: [
          {
            name: 'Баскет оригинальный',
            description: 'Куриные кусочки в фирменной хрустящей панировке.',
            price: 599,
            grams: 350,
          },
          {
            name: 'Баскет крылышек',
            description: 'Куриные крылышки с пряностями.',
            price: 549,
            grams: 300,
          },
          {
            name: 'Баскет ножек',
            description: 'Куриные ножки в хрустящей панировке.',
            price: 579,
            grams: 350,
          },
          {
            name: 'Острые крылышки',
            description: 'Крылышки с острой хрустящей панировкой.',
            price: 399,
            grams: 220,
          },
          {
            name: 'Стрипсы',
            description: 'Полоски куриного филе в панировке.',
            price: 329,
            grams: 180,
          },
          {
            name: 'Наггетсы',
            description: 'Куриное филе в золотистой панировке.',
            price: 249,
            grams: 150,
          },
        ],
      },
      {
        name: 'Роллы и твистеры',
        image: image.burger,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 22],
        target: 6,
        dishes: [
          {
            name: 'Ростмастер',
            description:
              'Курица в панировке, овощи и соус в пшеничной лепёшке.',
            price: 329,
            grams: 220,
          },
          {
            name: 'Ростмастер Чиз',
            description: 'Курица, сыр, овощи и соус в пшеничной лепёшке.',
            price: 359,
            grams: 240,
          },
          {
            name: 'Твистер',
            description: 'Курица, салат и соус в мягкой тортилье.',
            price: 299,
            grams: 190,
          },
          {
            name: 'Твистер Острый',
            description: 'Острая курица, салат и соус в тортилье.',
            price: 319,
            grams: 195,
          },
          {
            name: 'Шеф-ролл',
            description: 'Куриное филе, свежие овощи и фирменный соус.',
            price: 319,
            grams: 210,
          },
          {
            name: 'Твистер с сыром',
            description: 'Курица, сыр, салат и соус в тортилье.',
            price: 339,
            grams: 205,
          },
        ],
      },
      {
        name: 'Гарниры и закуски',
        image: image.sides,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 13, 29],
        target: 6,
        dishes: [
          {
            name: 'Картофель фри',
            description: 'Картофель фри с хрустящей корочкой.',
            price: 159,
            grams: 120,
          },
          {
            name: 'Картофель по-деревенски',
            description: 'Пряные картофельные дольки.',
            price: 199,
            grams: 150,
          },
          {
            name: 'Коул слоу',
            description: 'Капустный салат с морковью и лёгкой заправкой.',
            price: 149,
            grams: 120,
          },
          {
            name: 'Кукуруза',
            description: 'Сладкая кукуруза в початке.',
            price: 169,
            grams: 150,
          },
          {
            name: 'Сырный соус',
            description: 'Порционный сырный соус.',
            price: 69,
            grams: 30,
          },
          {
            name: 'Кетчуп',
            description: 'Порционный томатный соус.',
            price: 49,
            grams: 30,
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        target: 6,
        dishes: [
          {
            name: 'Пирожок с вишней',
            description: 'Пирожок из слоёного теста с вишнёвой начинкой.',
            price: 149,
            grams: 95,
          },
          {
            name: 'Пирожок с малиной',
            description: 'Слоёный пирожок с малиновой начинкой.',
            price: 149,
            grams: 95,
          },
          {
            name: 'Маффин шоколадный',
            description: 'Шоколадный маффин с мягкой текстурой.',
            price: 189,
            grams: 110,
          },
          {
            name: 'Чизкейк',
            description: 'Нежный сливочный чизкейк.',
            price: 229,
            grams: 120,
          },
          {
            name: 'Мороженое рожок',
            description: 'Ванильное мороженое в вафельном рожке.',
            price: 119,
            grams: 90,
          },
          {
            name: 'Молочный коктейль',
            description: 'Охлаждённый молочный коктейль.',
            price: 199,
            grams: 300,
          },
        ],
      },
      {
        name: 'Напитки',
        image: image.drink,
        globalCategorySlug: 'drinks',
        variantName: '0,4 л',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [0, 0, 10],
        target: 6,
        dishes: [
          {
            name: 'Кола',
            description: 'Газированный напиток со вкусом колы.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Кола без сахара',
            description: 'Газированный напиток со вкусом колы без сахара.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Апельсиновый напиток',
            description: 'Газированный напиток со вкусом апельсина.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Лимонный напиток',
            description: 'Газированный лимонно-лаймовый напиток.',
            price: 149,
            grams: 400,
          },
          {
            name: 'Чай холодный',
            description: 'Охлаждённый чёрный чай.',
            price: 139,
            grams: 400,
          },
          {
            name: 'Вода без газа',
            description: 'Питьевая негазированная вода.',
            price: 119,
            grams: 500,
          },
        ],
      },
    ],
  },
  {
    restaurantSlug: 'hinkali-point',
    sections: [
      {
        name: 'Хинкали',
        image: image.hot,
        globalCategorySlug: 'hinkali',
        variantName: '5 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [9, 8, 23],
        target: 6,
        dishes: [
          {
            name: 'Хинкали с говядиной',
            description: 'Сочные хинкали с говядиной и зеленью.',
            price: 390,
            grams: 350,
          },
          {
            name: 'Хинкали с бараниной',
            description: 'Хинкали с рубленой бараниной и зеленью.',
            price: 490,
            grams: 350,
          },
          {
            name: 'Хинкали с сыром',
            description: 'Хинкали с грузинским сыром.',
            price: 420,
            grams: 330,
          },
          {
            name: 'Хинкали с картофелем и грибами',
            description: 'Хинкали с картофелем, грибами и зеленью.',
            price: 360,
            grams: 330,
          },
          {
            name: 'Хинкали с курицей',
            description: 'Хинкали с куриным фаршем и зеленью.',
            price: 390,
            grams: 340,
          },
          {
            name: 'Жареные хинкали с мясом',
            description: 'Обжаренные хинкали с мясной начинкой.',
            price: 450,
            grams: 360,
          },
        ],
      },
      {
        name: 'Хачапури и выпечка',
        image: image.hot,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [10, 14, 30],
        target: 6,
        dishes: [
          {
            name: 'Хачапури по-аджарски',
            description: 'Лодочка из теста с сыром и яйцом.',
            price: 590,
            grams: 350,
          },
          {
            name: 'Хачапури по-мегрельски',
            description: 'Закрытая лепёшка с сыром внутри и сверху.',
            price: 620,
            grams: 400,
          },
          {
            name: 'Хачапури по-имеретински',
            description: 'Тонкая лепёшка с начинкой из сыра.',
            price: 570,
            grams: 360,
          },
          {
            name: 'Хачапури с грушей и дорблю',
            description: 'Лепёшка с грушей и сыром дорблю.',
            price: 750,
            grams: 360,
          },
          {
            name: 'Ачма',
            description: 'Слоёная выпечка с сыром сулугуни.',
            price: 560,
            grams: 280,
          },
          {
            name: 'Осетинский пирог с зеленью',
            description: 'Пирог с зеленью и рассольным сыром.',
            price: 740,
            grams: 450,
          },
        ],
      },
      {
        name: 'Салаты и закуски',
        image: image.salad,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 11, 12],
        target: 6,
        dishes: [
          {
            name: 'Овощной салат по-грузински',
            description: 'Свежие томаты, огурцы, зелень и ореховая заправка.',
            price: 490,
            grams: 220,
          },
          {
            name: 'Пхали из шпината',
            description: 'Шпинат с грецким орехом и грузинскими специями.',
            price: 390,
            grams: 160,
          },
          {
            name: 'Пхали из свёклы',
            description: 'Свёкла, грецкий орех, чеснок и зелень.',
            price: 390,
            grams: 160,
          },
          {
            name: 'Рулетики из баклажанов',
            description: 'Баклажаны с ореховой начинкой и гранатом.',
            price: 520,
            grams: 180,
          },
          {
            name: 'Сациви из курицы',
            description: 'Курица в соусе из грецкого ореха и специй.',
            price: 590,
            grams: 200,
          },
          {
            name: 'Запечённый перец рамиро',
            description: 'Перец рамиро с надуги, зеленью и мятой.',
            price: 590,
            grams: 200,
          },
        ],
      },
      {
        name: 'Супы',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 5, 8],
        target: 6,
        dishes: [
          {
            name: 'Харчо',
            description:
              'Говяжий бульон, мясо, рис, томаты и грузинские специи.',
            price: 520,
            grams: 350,
          },
          {
            name: 'Чихиртма',
            description: 'Куриный суп с яйцом, зеленью и лёгкой кислинкой.',
            price: 490,
            grams: 350,
          },
          {
            name: 'Окрошка на мацони',
            description: 'Холодный суп на мацони с овощами и зеленью.',
            price: 550,
            grams: 350,
          },
          {
            name: 'Окрошка на квасе',
            description: 'Холодный суп на квасе с овощами и зеленью.',
            price: 550,
            grams: 350,
          },
          {
            name: 'Суп с бараниной',
            description: 'Баранина, овощи и ароматный бульон.',
            price: 590,
            grams: 350,
          },
          {
            name: 'Куриный суп с лапшой',
            description: 'Куриный бульон, домашняя лапша и зелень.',
            price: 490,
            grams: 350,
          },
        ],
      },
      {
        name: 'Горячие блюда',
        image: image.hot,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [10, 9, 13],
        target: 6,
        dishes: [
          {
            name: 'Оджахури со свининой',
            description: 'Свинина, картофель, лук и грузинские специи.',
            price: 790,
            grams: 300,
          },
          {
            name: 'Лобио',
            description: 'Красная фасоль с пряностями, кинзой и сулугуни.',
            price: 640,
            grams: 280,
          },
          {
            name: 'Чахохбили из курицы',
            description: 'Курица, томаты, лук и зелень.',
            price: 690,
            grams: 300,
          },
          {
            name: 'Долма',
            description: 'Виноградные листья с мясной начинкой и мацони.',
            price: 760,
            grams: 250,
          },
          {
            name: 'Люля-кебаб из курицы',
            description: 'Куриный люля-кебаб с зеленью и соусом.',
            price: 790,
            grams: 300,
          },
          {
            name: 'Шашлык из свинины',
            description: 'Свинина на гриле с маринованным луком.',
            price: 870,
            grams: 300,
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 14, 42],
        target: 6,
        dishes: [
          {
            name: 'Медовик',
            description: 'Медовые коржи со сливочным кремом.',
            price: 530,
            grams: 150,
          },
          {
            name: 'Пахлава',
            description: 'Слоёный десерт с орехами и мёдом.',
            price: 430,
            grams: 120,
          },
          {
            name: 'Наполеон с клубникой',
            description: 'Слоёный торт с кремом и клубникой.',
            price: 520,
            grams: 150,
          },
          {
            name: 'Чурчхела',
            description: 'Орехи в загущённом виноградном соке.',
            price: 290,
            grams: 100,
          },
          {
            name: 'Пеламуши',
            description: 'Грузинский десерт из виноградного сока и муки.',
            price: 390,
            grams: 150,
          },
          {
            name: 'Варенье к чаю',
            description: 'Домашнее ягодное варенье.',
            price: 190,
            grams: 80,
          },
        ],
      },
    ],
  },
];

function ingredientNutrition(name: string) {
  const lowerName = name.toLocaleLowerCase('ru-RU');
  const grams = /булоч|леп[её]ш/.test(lowerName)
    ? 50
    : /котлет|куриц|говяж|лосос|кревет|рыб/.test(lowerName)
      ? 55
      : /сыр/.test(lowerName)
        ? 25
        : /соус|майонез/.test(lowerName)
          ? 20
          : 15;
  const macros = /сыр/.test(lowerName)
    ? [6, 7, 1, 90]
    : /соус|майонез/.test(lowerName)
      ? [0.2, 4, 2, 45]
      : /булоч|леп[её]ш/.test(lowerName)
        ? [4, 2, 24, 125]
        : /котлет|куриц|говяж|лосос|кревет|рыб/.test(lowerName)
          ? [11, 7, 2, 115]
          : [0.3, 0.2, 0.6, 5];
  const portion = (per100g: number) =>
    Math.round(((grams * per100g) / 100) * 10) / 10;
  return {
    gramsPerReferenceServing: grams,
    proteinPerReferenceServing: portion(macros[0]),
    fatPerReferenceServing: portion(macros[1]),
    carbsPerReferenceServing: portion(macros[2]),
    caloriesPerReferenceServing: portion(macros[3]),
    nutritionIsEstimate: true,
  };
}

export async function seedExpandedRestaurantMenus(prisma: PrismaClient) {
  let addedCategories = 0;
  let addedDishes = 0;
  for (const restaurantSeed of menuSeeds) {
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug: restaurantSeed.restaurantSlug },
      select: { id: true },
    });
    if (!restaurant) continue;

    let menu = await prisma.menu.findFirst({
      where: { restaurantId: restaurant.id },
      orderBy: { id: 'asc' },
      select: { id: true },
    });
    if (!menu) {
      menu = await prisma.menu.create({
        data: { name: 'Основное меню', restaurantId: restaurant.id },
        select: { id: true },
      });
    }

    for (const section of restaurantSeed.sections) {
      let category = await prisma.menuCategory.findFirst({
        where: { menuId: menu.id, name: section.name },
        select: { id: true, position: true },
      });

      if (!category) {
        const existingCategories = await prisma.menuCategory.findMany({
          where: { menuId: menu.id },
          select: { position: true, categoryId: true },
        });
        const nextPosition =
          Math.max(0, ...existingCategories.map(({ position }) => position)) +
          1;
        const globalCategory = section.globalCategorySlug
          ? await prisma.category.findUnique({
              where: { slug: section.globalCategorySlug },
              select: { id: true },
            })
          : null;
        const categoryId =
          globalCategory &&
          !existingCategories.some(
            ({ categoryId }) => categoryId === globalCategory.id,
          )
            ? globalCategory.id
            : null;
        category = await prisma.menuCategory.create({
          data: {
            name: section.name,
            position: nextPosition,
            menuId: menu.id,
            image: section.image,
            categoryId,
          },
          select: { id: true, position: true },
        });
        addedCategories += 1;
      }

      const existingItems = await prisma.menuItem.findMany({
        where: { categoryId: category.id },
        select: { name: true },
      });
      const existingNames = new Set(existingItems.map(({ name }) => name));
      let itemCount = existingItems.length;

      for (const dish of section.dishes) {
        if (itemCount >= section.target) break;
        if (existingNames.has(dish.name)) continue;

        const [proteinPer100g, fatPer100g, carbsPer100g] =
          section.nutritionPer100g;
        const caloriesPer100g = Math.round(
          proteinPer100g * 4 + fatPer100g * 9 + carbsPer100g * 4,
        );
        const factor = dish.grams / 100;
        await prisma.menuItem.create({
          data: {
            name: dish.name,
            description: dish.description,
            image: section.image,
            tasteProfile: section.taste,
            categoryId: category.id,
            ...(dish.ingredients?.length
              ? {
                  ingredients: {
                    create: dish.ingredients.map(
                      ({ name, canRemove }, position) => ({
                        name,
                        canRemove,
                        isRequired: !canRemove,
                        position,
                        ...ingredientNutrition(name),
                      }),
                    ),
                  },
                }
              : {}),
            variants: {
              create: {
                name: section.variantName ?? 'Стандарт',
                price: dish.price,
                servingGrams: dish.grams,
                proteinPerServing:
                  Math.round(proteinPer100g * factor * 10) / 10,
                fatPerServing: Math.round(fatPer100g * factor * 10) / 10,
                carbsPerServing: Math.round(carbsPer100g * factor * 10) / 10,
                caloriesPerServing: Math.round(caloriesPer100g * factor),
                proteinPer100g,
                fatPer100g,
                carbsPer100g,
                caloriesPer100g,
                nutritionIsEstimate: true,
              },
            },
          },
          select: { id: true },
        });
        existingNames.add(dish.name);
        itemCount += 1;
        addedDishes += 1;
      }
    }
  }
  if (addedCategories || addedDishes) {
    console.info(
      `Расширение меню: добавлено разделов — ${addedCategories}, блюд — ${addedDishes}. Цены и КБЖУ — демонстрационные оценки.`,
    );
  }
}
