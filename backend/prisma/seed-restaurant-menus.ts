import { TasteProfile, type PrismaClient } from '@prisma/client';

type IngredientSeed = { name: string; canRemove: boolean };
type DishSeed = {
  name: string;
  description: string;
  price: number;
  grams: number;
  image?: string;
  ingredients?: IngredientSeed[];
};
type MenuSectionSeed = {
  name: string;
  image: string;
  globalCategorySlug?: string;
  variantName?: string;
  moveExistingDishNames?: string[];
  renameExistingFrom?: string[];
  taste: TasteProfile;
  nutritionPer100g: [protein: number, fat: number, carbs: number];
  dishes: DishSeed[];
};
type RestaurantMenuSeed = {
  restaurantSlug: string;
  sections: MenuSectionSeed[];
  removeEmptyCategoryNames?: string[];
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
const burgerKingImage = (section: string, file: string) =>
  `/images/menu/burger-king/${section}/${file}`;
const hinkaliPointImage = (file: string) =>
  `/images/menu/hinkali-point/${file}`;
const rosticsImage = (section: string, file: string) =>
  `/images/menu/rostics/${section}/${file}`;
const sushiWokImage = (file: string) => `/images/menu/sushi-wok/${file}`;
const tanukiImage = (file: string) => `/images/menu/tanuki/${file}`;
const existingDishImageMappings: Record<string, Record<string, string>> = {
  'vkusno-i-tochka': {
    Американо: '/images/menu/vkusno-i-tochka/amerikano.jpg',
    'Антлатик Бургер Кунжутный':
      '/images/menu/vkusno-i-tochka/antlatik_burger_kunzhutny.jpg',
    'Биг хит': '/images/menu/vkusno-i-tochka/big_hit.jpg',
    'Биг спешиал': '/images/menu/vkusno-i-tochka/big_speshal.jpg',
    Чикенбургер: '/images/menu/vkusno-i-tochka/chikenburger.jpg',
    'Кола со вкусом вишни': '/images/menu/vkusno-i-tochka/cola_vishnya.jpg',
    'Добрый кола': '/images/menu/vkusno-i-tochka/dobry_kola.jpg',
    'Фреш ролл': '/images/menu/vkusno-i-tochka/fresh_roll.jpg',
    Гамбургер: '/images/menu/vkusno-i-tochka/gamburger.jpg',
    'Гранд де Люкс Чипотл':
      '/images/menu/vkusno-i-tochka/grand_de_lux_chipotl.jpg',
    Капучино: '/images/menu/vkusno-i-tochka/kapuchino.jpg',
    'Картофель Фри': '/images/menu/vkusno-i-tochka/kartofel_fri.jpg',
    'Картофель по-деревенски':
      '/images/menu/vkusno-i-tochka/kartofel_po_derevenski.jpg',
    Кетчуп: '/images/menu/vkusno-i-tochka/ketchup.jpg',
    'Липтон зеленый': '/images/menu/vkusno-i-tochka/lipton_zeleny.jpg',
    'Двойной маффин с яйцом и беконом':
      '/images/menu/vkusno-i-tochka/maffin_dvoynoy_yayco_bekon.jpg',
    'Маффин с шоколадом': '/images/menu/vkusno-i-tochka/maffin_shokoladny.jpg',
    Наггетсы: '/images/menu/vkusno-i-tochka/naggetsy.jpg',
    'Печенье Белый шоколад':
      '/images/menu/vkusno-i-tochka/pechene_bely_shokolad.jpg',
    'Пирожок Клубника со сливками':
      '/images/menu/vkusno-i-tochka/pirojok_klubnika_slivki.jpg',
    'Рулетик с творогом': '/images/menu/vkusno-i-tochka/ruletik_tvorog.jpg',
    'Рулетик с творогом и шоколадом':
      '/images/menu/vkusno-i-tochka/ruletik_tvorog_shokolad.jpg',
    'Салат Цезарь': '/images/menu/vkusno-i-tochka/salat_cezar.jpg',
    'Сырный соус': '/images/menu/vkusno-i-tochka/sous_syrny.jpg',
    'Тост с ростбифом': '/images/menu/vkusno-i-tochka/tost_s_rostbifom.jpg',
    'Тост в ветчиной': '/images/menu/vkusno-i-tochka/tost_vetchina.jpg',
  },
  'burger-king': {
    'Картофель фри': burgerKingImage('sides', 'king_fries.png'),
  },
  'dodo-pizza': {
    Пепперони: '/images/menu/dodo-pizza/pizzas/01_pepperoni.jpg',
    'Четыре сыра': '/images/menu/dodo-pizza/pizzas/02_four_cheese.jpg',
    Маргарита: '/images/menu/dodo-pizza/pizzas/03_margherita.jpg',
    'Ветчина и грибы':
      '/images/menu/dodo-pizza/pizzas/04_ham_and_mushrooms.jpg',
    Мясная: '/images/menu/dodo-pizza/pizzas/05_meat.jpg',
    'Цыплёнок барбекю': '/images/menu/dodo-pizza/pizzas/06_chicken_bbq.jpg',
    Хашбрауны: '/images/menu/dodo-pizza/breakfast/hashbrowns.jpg',
    'Омлет с сыром': '/images/menu/dodo-pizza/breakfast/omelet-cheese.jpg',
    Сырники: '/images/menu/dodo-pizza/breakfast/syrniki.jpg',
    Капучино: '/images/menu/dodo-pizza/drinks/cappuccino.jpg',
    Круассан: '/images/menu/dodo-pizza/desserts/croissant.jpg',
  },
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
        dishes: [
          {
            name: 'Филадельфия',
            description: 'Лосось, сливочный сыр, огурец, рис и нори.',
            price: 690,
            grams: 210,
            image: tanukiImage('08_philadelphia_roll.jpg'),
          },
          {
            name: 'Калифорния',
            description: 'Краб-микс, авокадо, огурец, масаго, рис и нори.',
            price: 620,
            grams: 205,
            image: tanukiImage('12_california_style_roll.jpg'),
          },
          {
            name: 'Тануки',
            description:
              'Креветка, краб-микс, гуакамоле, сливочный сыр и хрустящий огурец.',
            price: 790,
            grams: 197,
            image: tanukiImage('01_tanuki_roll.jpg'),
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
            image: tanukiImage('02_daku_roll.jpg'),
          },
          {
            name: 'Креветка Васаби',
            description:
              'Креветка, огурец, авокадо, салат айсберг, миндаль и васаби-соус.',
            price: 720,
            grams: 190,
            image: tanukiImage('03_shrimp_wasabi_roll.jpg'),
          },
          {
            name: 'Карамельный угорь',
            description:
              'Угорь, лосось, авокадо, сливочный сыр, кунжут и соус унаги.',
            price: 760,
            grams: 205,
            image: tanukiImage('04_caramel_eel_roll.jpg'),
          },
          {
            name: 'Аригато',
            description:
              'Ролл с креветкой, авокадо, огурцом и фирменным соусом.',
            price: 680,
            grams: 200,
            image: tanukiImage('05_arigato_roll.jpg'),
          },
          {
            name: 'Унаги Торуфу',
            description:
              'Угорь, шиитаке, огурец, сурими и соусы унаги и спайси.',
            price: 730,
            grams: 190,
            image: tanukiImage('06_unagi_tofu_roll.jpg'),
          },
          {
            name: 'Запечённый лосось',
            description: 'Лосось, сливочный сыр, рис и запечённая шапочка.',
            price: 710,
            grams: 200,
            image: tanukiImage('07_baked_salmon_roll.jpg'),
          },
          {
            name: 'Ролл с креветкой',
            description: 'Креветка, сливочный сыр, огурец, рис и нори.',
            price: 650,
            grams: 190,
            image: tanukiImage('09_shrimp_roll.jpg'),
          },
        ],
      },
      {
        name: 'Суши и гунканы',
        image: image.rolls,
        variantName: '1 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 5, 24],
        dishes: [
          {
            name: 'Суши с лососем',
            description: 'Лосось и рис.',
            price: 190,
            grams: 35,
            image: tanukiImage('sushi_s_lososem.jpg'),
          },
          {
            name: 'Суши с тунцом',
            description: 'Тунец и рис.',
            price: 190,
            grams: 35,
            image: tanukiImage('sushi_s_tuncom.jpg'),
          },
          {
            name: 'Суши с угрём',
            description: 'Угорь, рис и соус унаги.',
            price: 210,
            grams: 38,
            image: tanukiImage('sushi_s_ugrem.jpg'),
          },
          {
            name: 'Суши с креветкой',
            description: 'Креветка и рис.',
            price: 190,
            grams: 35,
            image: tanukiImage('sushi_s_krevetkoy.jpg'),
          },
          {
            name: 'Гункан Лосось спайси',
            description: 'Лосось, рис, нори и острый соус.',
            price: 220,
            grams: 42,
            image: tanukiImage('gunkan_losos_spaysi.jpg'),
          },
          {
            name: 'Гункан Креветка спайси',
            description: 'Креветка, рис, нори и острый соус.',
            price: 220,
            grams: 42,
            image: tanukiImage('gunkan_krevetka_spaysi.jpg'),
          },
        ],
      },
      {
        name: 'Супы',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [7, 6, 9],
        dishes: [
          {
            name: 'Тануки-ям',
            description:
              'Креветки и морепродукты в кокосовом бульоне с грибами; подаётся с рисом.',
            price: 690,
            grams: 420,
            image: tanukiImage('tanuki_yam.jpg'),
          },
          {
            name: 'Рамен с курицей',
            description:
              'Курица, яичная лапша, яйцо, овощи и бульон мисо-рамен.',
            price: 590,
            grams: 400,
            image: tanukiImage('ramen_s_kuricey.jpg'),
          },
          {
            name: 'Рамен с креветками',
            description:
              'Креветки, лапша, яйцо, шпинат и ростки сои в бульоне.',
            price: 690,
            grams: 370,
            image: tanukiImage('ramen_s_krevetkami.jpg'),
          },
          {
            name: 'Рамен с угрём',
            description:
              'Угорь, стеклянная лапша, грибы и яйцо в насыщенном бульоне.',
            price: 680,
            grams: 360,
            image: tanukiImage('ramen_s_ugrem.jpg'),
          },
          {
            name: 'Том-кха с курицей',
            description: 'Курица, грибы и рис в кокосовом супе том-кха.',
            price: 620,
            grams: 380,
            image: tanukiImage('tom_kha_s_kuricey.jpg'),
          },
          {
            name: 'Мисо-суп с креветкой',
            description: 'Креветка, тофу, вакаме и зелёный лук в мисо-бульоне.',
            price: 490,
            grams: 300,
            image: tanukiImage('miso_sup_s_krevetkoy.jpg'),
          },
        ],
      },
      {
        name: 'Горячее',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [9, 8, 20],
        dishes: [
          {
            name: 'Курица терияки',
            description: 'Курица с рисом и соусом терияки.',
            price: 620,
            grams: 320,
            image: tanukiImage('kurica_teriyaki.jpg'),
          },
          {
            name: 'Гречневая лапша с овощами',
            description: 'Гречневая лапша, овощи и соус терияки.',
            price: 560,
            grams: 280,
            image: tanukiImage('lapsha_grechnevaya_ovoshi.jpg'),
          },
          {
            name: 'Лапша с курицей',
            description: 'Яичная лапша с курицей и овощами.',
            price: 620,
            grams: 300,
            image: tanukiImage('lapsha_s_kuricey.jpg'),
          },
          {
            name: 'Тяхан с курицей',
            description: 'Обжаренный рис с курицей, яйцом и овощами.',
            price: 590,
            grams: 300,
            image: tanukiImage('tyahan_s_kuricey.jpg'),
          },
          {
            name: 'Тяхан с морепродуктами',
            description: 'Обжаренный рис с креветками и морепродуктами.',
            price: 720,
            grams: 300,
            image: tanukiImage('tyahan_s_moreproduktami.jpg'),
          },
          {
            name: 'Гёдза с курицей и овощами',
            description: 'Японские пельмени с курицей и овощами.',
            price: 520,
            grams: 180,
            image: tanukiImage('15_chicken_gyoza.jpg'),
          },
        ],
      },
      {
        name: 'Салаты и закуски',
        image: image.salad,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [8, 12, 12],
        dishes: [
          {
            name: 'Цезарь с курицей',
            description:
              'Курица, салат романо и айсберг, пармезан, яйцо, гренки и соус цезарь.',
            price: 690,
            grams: 240,
            image: tanukiImage('18_caesar_with_chicken.jpg'),
          },
          {
            name: 'Цезарь с креветками',
            description:
              'Креветки, салат, пармезан, яйцо, гренки и соус цезарь.',
            price: 760,
            grams: 230,
            image: tanukiImage('13_caesar_with_shrimp.jpg'),
          },
          {
            name: 'Чука с ореховым соусом',
            description: 'Водоросли чука, ореховый соус и кунжут.',
            price: 490,
            grams: 160,
            image: tanukiImage('14_chuka_with_nut_sauce.jpg'),
          },
          {
            name: 'Гёдза с курицей',
            description: 'Обжаренные японские пельмени с курицей.',
            price: 520,
            grams: 180,
            image: tanukiImage('15_chicken_gyoza.jpg'),
          },
          {
            name: 'Спринг-ролл с креветкой',
            description: 'Креветка, овощи и сливочный соус в рисовой бумаге.',
            price: 620,
            grams: 190,
            image: tanukiImage('16_shrimp_spring_roll.jpg'),
          },
          {
            name: 'Баклажаны и томаты',
            description:
              'Хрустящие баклажаны, томаты, кинза, красный лук и фирменный соус.',
            price: 590,
            grams: 200,
            image: tanukiImage('17_eggplant_and_tomatoes.jpg'),
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        dishes: [
          {
            name: 'Моти манго',
            description: 'Рисовое тесто с нежной начинкой манго.',
            price: 290,
            grams: 90,
            image: tanukiImage('19_mango_mochi.jpg'),
          },
          {
            name: 'Моти клубника',
            description: 'Рисовое тесто с клубничной начинкой.',
            price: 290,
            grams: 90,
            image: tanukiImage('20_strawberry_mochi.jpg'),
          },
          {
            name: 'Моти шоколад',
            description: 'Рисовое тесто с шоколадной начинкой.',
            price: 290,
            grams: 90,
            image: tanukiImage('21_chocolate_mochi.jpg'),
          },
          {
            name: 'Чизкейк Нью-Йорк',
            description: 'Классический сливочный чизкейк.',
            price: 390,
            grams: 120,
            image: tanukiImage('22_new_york_cheesecake.jpg'),
          },
          {
            name: 'Шоколадный фондан',
            description: 'Тёплый шоколадный десерт с жидкой серединой.',
            price: 420,
            grams: 130,
            image: tanukiImage('23_chocolate_fondant.jpg'),
          },
          {
            name: 'Сладкий ролл с фруктами',
            description: 'Сладкий ролл с фруктами и сливочной начинкой.',
            price: 450,
            grams: 180,
            image: tanukiImage('24_sweet_fruit_roll.jpg'),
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
        dishes: [
          {
            name: 'Филадельфия',
            description: 'Лосось, сливочный сыр, огурец, рис и нори.',
            price: 590,
            grams: 242,
            image: sushiWokImage('01_filadelfiya.jpg'),
          },
          {
            name: 'Калифорния',
            description: 'Краб-крем, авокадо, огурец и масаго.',
            price: 490,
            grams: 207,
            image: sushiWokImage('02_kaliforniya.jpg'),
          },
          {
            name: 'Яки лосось',
            description:
              'Лосось терияки, сливочный сыр, омлет, соусы и кунжут.',
            price: 520,
            grams: 196,
            image: sushiWokImage('03_yaki_losos.jpg'),
          },
          {
            name: 'Чикен масага',
            description:
              'Цыплёнок, сливочный сыр, огурец, масаго и медовый соус.',
            price: 470,
            grams: 202,
            image: sushiWokImage('04_chiken_masaga.jpg'),
          },
          {
            name: 'Мияги',
            description:
              'Лосось терияки, авокадо, сливочный сыр, кунжут и соусы.',
            price: 520,
            grams: 196,
            image: sushiWokImage('05_miyagi.jpg'),
          },
          {
            name: 'Цезарь ролл',
            description: 'Цыплёнок, айсберг, томаты черри и соус цезарь.',
            price: 450,
            grams: 212,
            image: sushiWokImage('06_cezar_roll.jpg'),
          },
        ],
      },
      {
        name: 'Запечённые роллы',
        image: image.rolls,
        variantName: '8 шт',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [9, 9, 24],
        dishes: [
          {
            name: 'Запечённая Филадельфия',
            description: 'Лосось, сливочный сыр, рис и запечённый соус.',
            price: 620,
            grams: 240,
            image: sushiWokImage('07_zapechennaya_filadelfiya.jpg'),
          },
          {
            name: 'Запечённый с крабом',
            description: 'Краб-крем, огурец, рис и сырная шапочка.',
            price: 490,
            grams: 230,
            image: sushiWokImage('08_zapechennyy_s_krabom.jpg'),
          },
          {
            name: 'Запечённый с креветкой',
            description: 'Креветка, сливочный сыр, рис и соус спайси.',
            price: 560,
            grams: 230,
            image: sushiWokImage('09_zapechennyy_s_krevetkoy.jpg'),
          },
          {
            name: 'Запечённый с угрём',
            description: 'Угорь, огурец, рис и соус унаги.',
            price: 590,
            grams: 230,
            image: sushiWokImage('10_zapechennyy_s_ugrem.jpg'),
          },
          {
            name: 'Запечённый Цезарь',
            description: 'Цыплёнок, айсберг, рис и соус цезарь.',
            price: 470,
            grams: 220,
            image: sushiWokImage('11_zapechennyy_cezar.jpg'),
          },
          {
            name: 'Запечённый с лососем',
            description: 'Лосось, сливочный сыр, рис и нежный запечённый соус.',
            price: 590,
            grams: 230,
            image: sushiWokImage('12_zapechennyy_s_lososem.jpg'),
          },
        ],
      },
      {
        name: 'WOK',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [8, 7, 22],
        dishes: [
          {
            name: 'ВОК Классический',
            description: 'Цыплёнок, удон, грибы и овощи в соусе терияки.',
            price: 490,
            grams: 415,
            image: sushiWokImage('13_wok_klassicheskiy.jpg'),
          },
          {
            name: 'ВОК Фунчоза терияки',
            description: 'Фунчоза, цыплёнок, шиитаке, овощи и соус терияки.',
            price: 520,
            grams: 390,
            image: sushiWokImage('14_wok_funchoza_teriyaki.jpg'),
          },
          {
            name: 'ВОК Фунчоза в сливочном соусе',
            description: 'Фунчоза, цыплёнок, шиитаке и сливочный соус.',
            price: 520,
            grams: 370,
            image: sushiWokImage('15_wok_funchoza_slivochnyy.jpg'),
          },
          {
            name: 'ВОК Морской',
            description: 'Удон, креветки, лосось, овощи и сливочный соус.',
            price: 640,
            grams: 310,
            image: sushiWokImage('16_wok_morskoy.jpg'),
          },
          {
            name: 'ВОК Тайская креветка',
            description: 'Креветки, цыплёнок, рис и овощи в остром соусе.',
            price: 590,
            grams: 370,
            image: sushiWokImage('17_wok_tayskaya_krevetka.jpg'),
          },
          {
            name: 'Рис с цыплёнком по-китайски',
            description: 'Рис, цыплёнок, яйцо, чеснок и соевый соус.',
            price: 490,
            grams: 440,
            image: sushiWokImage('18_ris_s_cyplenkom_po_kitayski.jpg'),
          },
        ],
      },
      {
        name: 'Супы',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 5, 9],
        dishes: [
          {
            name: 'Том ям с цыплёнком',
            description: 'Цыплёнок, грибы и томаты черри в супе том ям.',
            price: 520,
            grams: 360,
            image: sushiWokImage('20_tom_yam_s_cyplenkom.jpg'),
          },
          {
            name: 'Том ям с креветками',
            description:
              'Креветки, грибы, томаты черри и кокосовый бульон том ям.',
            price: 590,
            grams: 360,
            image: sushiWokImage('21_tom_yam_s_krevetkami.jpg'),
          },
          {
            name: 'Кимчи суп',
            description: 'Мисо-бульон, яйцо, тофу, вакаме и кимчи.',
            price: 390,
            grams: 310,
            image: sushiWokImage('22_sup_kimchi.jpg'),
          },
          {
            name: 'Сливочный суп с лососем',
            description: 'Лосось, рис, вакаме и сливочный мисо-бульон.',
            price: 490,
            grams: 310,
            image: sushiWokImage('23_slivochnyy_sup_s_lososem.jpg'),
          },
          {
            name: 'Куриный суп',
            description: 'Куриный бульон, цыплёнок, рис и зелёный лук.',
            price: 350,
            grams: 300,
            image: sushiWokImage('19_sup_kurinyy.jpg'),
          },
          {
            name: 'Мисо суп',
            description: 'Мисо-бульон, тофу, вакаме и зелёный лук.',
            price: 320,
            grams: 310,
            image: sushiWokImage('24_miso_sup.jpg'),
          },
        ],
      },
      {
        name: 'Салаты и закуски',
        image: image.salad,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [7, 10, 12],
        dishes: [
          {
            name: 'Витаминный салат',
            description:
              'Капуста, морковь, кунжут и лёгкая азиатская заправка.',
            price: 290,
            grams: 200,
            image: sushiWokImage('01_vitamin_salad.jpg'),
          },
          {
            name: 'Салат Чука',
            description: 'Водоросли чука, лимон, кунжут и ореховый соус.',
            price: 390,
            grams: 152,
            image: sushiWokImage('02_chuka_salad.jpg'),
          },
          {
            name: 'Салат Цезарь с цыплёнком',
            description: 'Салат, цыплёнок, томаты, сыр и соус цезарь.',
            price: 490,
            grams: 220,
            image: sushiWokImage('06_caesar_with_chicken.jpg'),
          },
          {
            name: 'Гёдза с курицей и овощами',
            description: 'Японские пельмени с цыплёнком и овощами.',
            price: 430,
            grams: 180,
            image: sushiWokImage('03_chicken_gyoza.jpg'),
          },
          {
            name: 'Креветки темпура',
            description: 'Креветки в лёгкой хрустящей панировке.',
            price: 590,
            grams: 180,
            image: sushiWokImage('04_shrimp_tempura.jpg'),
          },
          {
            name: 'Спринг-ролл с крабом',
            description: 'Краб-крем, огурец, салат айсберг и спайси-соус.',
            price: 450,
            grams: 200,
            image: sushiWokImage('05_shrimp_spring_roll.jpg'),
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        dishes: [
          {
            name: 'Моти манго',
            description: 'Японский рисовый десерт с начинкой манго.',
            price: 290,
            grams: 90,
            image: sushiWokImage('07_mango_mochi.jpg'),
          },
          {
            name: 'Моти клубника',
            description: 'Японский рисовый десерт с клубничной начинкой.',
            price: 290,
            grams: 90,
            image: sushiWokImage('08_strawberry_mochi.jpg'),
          },
          {
            name: 'Чизкейк',
            description: 'Сливочный чизкейк с песочной основой.',
            price: 390,
            grams: 120,
            image: sushiWokImage('09_new_york_cheesecake.jpg'),
          },
          {
            name: 'Шоколадный ролл',
            description: 'Сладкий ролл с шоколадной начинкой.',
            price: 350,
            grams: 150,
            image: sushiWokImage('10_chocolate_roll.jpg'),
          },
          {
            name: 'Пирожок с вишней',
            description: 'Слоёный пирожок с вишнёвой начинкой.',
            price: 190,
            grams: 100,
            image: sushiWokImage('11_cherry_pie.jpg'),
          },
          {
            name: 'Молочный десерт',
            description: 'Нежный сливочный десерт с ягодным топпингом.',
            price: 320,
            grams: 130,
            image: sushiWokImage('12_milk_dessert.jpg'),
          },
        ],
      },
    ],
  },
  {
    restaurantSlug: 'burger-king',
    removeEmptyCategoryNames: ['Рыба'],
    sections: [
      {
        name: 'Бургеры',
        image: image.burger,
        globalCategorySlug: 'burgers',
        moveExistingDishNames: ['Фиш Бургер'],
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 14, 22],
        dishes: [
          {
            name: 'Воппер',
            description:
              'Говяжья котлета на огне, томат, салат, огурцы, лук и майонез.',
            price: 429,
            grams: 270,
            image: burgerKingImage('burgers', 'whopper.png'),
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
            image: burgerKingImage('burgers', 'whopper_cheese.png'),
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
            image: burgerKingImage('burgers', 'double_whopper.png'),
            ingredients: removableBurgerIngredients(
              'Две говяжьи котлеты на огне',
              'Майонез',
            ),
          },
          {
            name: 'Чизбургер',
            description: 'Говяжья котлета, сыр, лук, огурцы, кетчуп и горчица.',
            price: 189,
            grams: 150,
            image: burgerKingImage('burgers', 'cheeseburger.png'),
          },
          {
            name: 'Фиш Бургер',
            description:
              'Рыбное филе в панировке, салат и соус на картофельной булочке.',
            price: 299,
            grams: 190,
            image: burgerKingImage('chicken_and_wraps', 'fish_burger.png'),
          },
        ],
      },
      {
        name: 'Картофель и закуски',
        image: image.sides,
        globalCategorySlug: 'snacks-salads',
        moveExistingDishNames: ['Стрипсы'],
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [7, 14, 30],
        dishes: [
          {
            name: 'Картофель деревенский',
            description: 'Картофельные дольки с пряностями.',
            price: 219,
            grams: 150,
            image: burgerKingImage('sides', 'country_potatoes.png'),
          },
          {
            name: 'Наггетсы',
            description: 'Куриные наггетсы в хрустящей панировке.',
            price: 189,
            grams: 150,
            image: burgerKingImage('sides', 'nuggets.png'),
          },
          {
            name: 'Крылышки',
            description: 'Куриные крылышки с пряной панировкой.',
            price: 449,
            grams: 250,
            image: burgerKingImage('sides', 'chicken_wings.png'),
          },
          {
            name: 'Луковые кольца',
            description: 'Луковые кольца в хрустящей панировке.',
            price: 219,
            grams: 130,
            image: burgerKingImage('sides', 'onion_rings.png'),
          },
          {
            name: 'Сырные медальоны',
            description: 'Сырные медальоны в золотистой панировке.',
            price: 229,
            grams: 120,
            image: burgerKingImage('sides', 'cheese_bites.png'),
          },
          {
            name: 'Стрипсы',
            description: 'Куриное филе в хрустящей панировке.',
            price: 399,
            grams: 200,
            image: burgerKingImage('chicken_and_wraps', 'chicken_strips.png'),
          },
        ],
      },
      {
        name: 'Роллы',
        renameExistingFrom: ['Курица и роллы', 'Курица и рыба'],
        image: image.burger,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 20],
        dishes: [
          {
            name: 'Куриный ролл',
            description: 'Курица, свежие овощи и соус в пшеничной тортилье.',
            price: 319,
            grams: 210,
            image: burgerKingImage('chicken_and_wraps', 'chicken_wrap.png'),
          },
          {
            name: 'Хрустящий ролл с курицей',
            description: 'Хрустящая курица, овощи и соус в тортилье.',
            price: 329,
            grams: 220,
            image: burgerKingImage(
              'chicken_and_wraps',
              'crispy_chicken_wrap.png',
            ),
          },
          {
            name: 'Гриль-ролл с курицей',
            description: 'Курица гриль, овощи и соус в пшеничной тортилье.',
            price: 339,
            grams: 220,
            image: burgerKingImage(
              'chicken_and_wraps',
              'grilled_chicken_wrap.png',
            ),
          },
        ],
      },
      {
        name: 'Салаты',
        image: image.salad,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 20],
        moveExistingDishNames: ['Салат Цезарь'],
        dishes: [
          {
            name: 'Салат Цезарь',
            description: 'Салат, курица, томаты, сыр, гренки и соус цезарь.',
            price: 329,
            grams: 220,
            image: burgerKingImage('chicken_and_wraps', 'caesar_salad.png'),
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        dishes: [
          {
            name: 'Пирожок с вишней',
            description: 'Хрустящий пирожок с вишнёвой начинкой.',
            price: 165,
            grams: 100,
            image: burgerKingImage('desserts', 'cherry_pie.png'),
          },
          {
            name: 'Пирожок малина со сливками',
            description: 'Пирожок с малиновой начинкой и сливочным вкусом.',
            price: 170,
            grams: 100,
            image: burgerKingImage('desserts', 'raspberry_cream_pie.png'),
          },
          {
            name: 'Сандэй шоколадный',
            description: 'Мягкое мороженое с шоколадным топпингом.',
            price: 220,
            grams: 150,
            image: burgerKingImage('desserts', 'chocolate_sundae.png'),
          },
          {
            name: 'Сандэй клубничный',
            description: 'Мягкое мороженое с клубничным топпингом.',
            price: 220,
            grams: 150,
            image: burgerKingImage('desserts', 'strawberry_sundae.png'),
          },
          {
            name: 'Горячий брауни',
            description: 'Шоколадный десерт с насыщенным какао-вкусом.',
            price: 185,
            grams: 100,
            image: burgerKingImage('desserts', 'chocolate_brownie.png'),
          },
          {
            name: 'Милкшейк шоколадный',
            description: 'Молочный коктейль с шоколадным вкусом.',
            price: 185,
            grams: 300,
            image: burgerKingImage('desserts', 'chocolate_milkshake.png'),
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
        dishes: [
          {
            name: 'Кола',
            description: 'Газированный напиток со вкусом колы.',
            price: 149,
            grams: 400,
            image: burgerKingImage('drinks', 'cola.png'),
          },
          {
            name: 'Кола без сахара',
            description: 'Газированный напиток со вкусом колы без сахара.',
            price: 149,
            grams: 400,
            image: burgerKingImage('drinks', 'cola_zero.png'),
          },
          {
            name: 'Лимонно-лаймовая газировка',
            description: 'Лимонно-лаймовый газированный напиток.',
            price: 149,
            grams: 400,
            image: burgerKingImage('drinks', 'lemon_lime_soda.png'),
          },
          {
            name: 'Апельсиновая газировка',
            description: 'Газированный напиток со вкусом апельсина.',
            price: 149,
            grams: 400,
            image: burgerKingImage('drinks', 'orange_soda.png'),
          },
          {
            name: 'Ягодный напиток',
            description: 'Охлаждённый напиток с ягодным вкусом.',
            price: 139,
            grams: 300,
            image: burgerKingImage('drinks', 'berry_drink.png'),
          },
          {
            name: 'Вода без газа',
            description: 'Питьевая негазированная вода.',
            price: 119,
            grams: 500,
            image: burgerKingImage('drinks', 'water.png'),
          },
        ],
      },
    ],
  },
  {
    restaurantSlug: 'rostics',
    sections: [
      {
        name: 'Бургеры',
        image: image.burger,
        globalCategorySlug: 'burgers',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 21],
        dishes: [
          {
            name: 'Шефбургер',
            description: 'Куриная котлета в панировке, овощи и фирменный соус.',
            price: 349,
            grams: 220,
            image: rosticsImage('burgers', 'shefburger.jpg'),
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
            image: rosticsImage('burgers', 'shefburger_de_lyuks.jpg'),
          },
          {
            name: 'Чизбургер',
            description: 'Куриная котлета, сыр и соус в мягкой булочке.',
            price: 219,
            grams: 170,
            image: rosticsImage('burgers', 'chizburger.jpg'),
          },
          {
            name: 'Биг Маэстро',
            description: 'Большой бургер с курицей, сыром, овощами и соусом.',
            price: 429,
            grams: 280,
            image: rosticsImage('burgers', 'big_maestro.jpg'),
          },
          {
            name: 'Маэстро Чиз Бургер',
            description: 'Курица в панировке, сыр и свежие овощи.',
            price: 399,
            grams: 250,
            image: rosticsImage('burgers', 'maestro_chizburger.jpg'),
          },
        ],
      },
      {
        name: 'Курица и баскеты',
        image: image.hot,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [17, 13, 12],
        dishes: [
          {
            name: 'Баскет оригинальный',
            description: 'Куриные кусочки в фирменной хрустящей панировке.',
            price: 599,
            grams: 350,
            image: rosticsImage('chicken-baskets', 'basket_originalny.jpg'),
          },
          {
            name: 'Баскет крылышек',
            description: 'Куриные крылышки с пряностями.',
            price: 549,
            grams: 300,
            image: rosticsImage('chicken-baskets', 'basket_krylyshek.jpg'),
          },
          {
            name: 'Баскет ножек',
            description: 'Куриные ножки в хрустящей панировке.',
            price: 579,
            grams: 350,
            image: rosticsImage('chicken-baskets', 'basket_nozhek.jpg'),
          },
          {
            name: 'Острые крылышки',
            description: 'Крылышки с острой хрустящей панировкой.',
            price: 399,
            grams: 220,
            image: rosticsImage('chicken-baskets', 'ostrye_krylyshki.jpg'),
          },
          {
            name: 'Наггетсы',
            description: 'Куриное филе в золотистой панировке.',
            price: 249,
            grams: 150,
            image: rosticsImage('chicken-baskets', 'naggetsy.jpg'),
          },
        ],
      },
      {
        name: 'Роллы',
        renameExistingFrom: ['Роллы и твистеры'],
        image: image.burger,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [12, 13, 22],
        dishes: [
          {
            name: 'Ростмастер',
            description:
              'Курица в панировке, овощи и соус в пшеничной лепёшке.',
            price: 329,
            grams: 220,
            image: rosticsImage('rolls-and-twisters', 'rostmaster.jpg'),
          },
          {
            name: 'Ростмастер Чиз',
            description: 'Курица, сыр, овощи и соус в пшеничной лепёшке.',
            price: 359,
            grams: 240,
            image: rosticsImage('rolls-and-twisters', 'rostmaster_chiz.jpg'),
          },
          {
            name: 'Твистер',
            description: 'Курица, салат и соус в мягкой тортилье.',
            price: 299,
            grams: 190,
            image: rosticsImage('rolls-and-twisters', 'tvister.jpg'),
          },
          {
            name: 'Твистер Острый',
            description: 'Острая курица, салат и соус в тортилье.',
            price: 319,
            grams: 195,
            image: rosticsImage('rolls-and-twisters', 'tvister_ostry.jpg'),
          },
          {
            name: 'Шеф-ролл',
            description: 'Куриное филе, свежие овощи и фирменный соус.',
            price: 319,
            grams: 210,
            image: rosticsImage('rolls-and-twisters', 'shef_roll.jpg'),
          },
          {
            name: 'Твистер с сыром',
            description: 'Курица, сыр, салат и соус в тортилье.',
            price: 339,
            grams: 205,
            image: rosticsImage('rolls-and-twisters', 'tvister_s_syrom.jpg'),
          },
        ],
      },
      {
        name: 'Гарниры и закуски',
        image: image.sides,
        globalCategorySlug: 'snacks-salads',
        moveExistingDishNames: ['Стрипсы'],
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 13, 29],
        dishes: [
          {
            name: 'Картофель фри',
            description: 'Картофель фри с хрустящей корочкой.',
            price: 159,
            grams: 120,
            image: rosticsImage('sides', 'kartofel_fri_garnir.jpg'),
          },
          {
            name: 'Картофель по-деревенски',
            description: 'Пряные картофельные дольки.',
            price: 199,
            grams: 150,
            image: rosticsImage('sides', 'kartofel_po_derevenski.jpg'),
          },
          {
            name: 'Стрипсы',
            description: 'Полоски куриного филе в панировке.',
            price: 329,
            grams: 180,
            image: rosticsImage('chicken-baskets', 'stripsy.jpg'),
          },
          {
            name: 'Коул слоу',
            description: 'Капустный салат с морковью и лёгкой заправкой.',
            price: 149,
            grams: 120,
            image: rosticsImage('sides', 'koul_slou.jpg'),
          },
          {
            name: 'Кукуруза',
            description: 'Сладкая кукуруза в початке.',
            price: 169,
            grams: 150,
            image: rosticsImage('sides', 'kukuruza.jpg'),
          },
          {
            name: 'Сырный соус',
            description: 'Порционный сырный соус.',
            price: 69,
            grams: 30,
            image: rosticsImage('sides', 'syrny_sous.jpg'),
          },
          {
            name: 'Кетчуп',
            description: 'Порционный томатный соус.',
            price: 49,
            grams: 30,
            image: rosticsImage('sides', 'ketchup.jpg'),
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 13, 43],
        dishes: [
          {
            name: 'Пирожок с вишней',
            description: 'Пирожок из слоёного теста с вишнёвой начинкой.',
            price: 149,
            grams: 95,
            image: rosticsImage('desserts', 'pirozhok_s_vishney.jpg'),
          },
          {
            name: 'Пирожок с малиной',
            description: 'Слоёный пирожок с малиновой начинкой.',
            price: 149,
            grams: 95,
            image: rosticsImage('desserts', 'pirozhok_s_malinoy.jpg'),
          },
          {
            name: 'Маффин шоколадный',
            description: 'Шоколадный маффин с мягкой текстурой.',
            price: 189,
            grams: 110,
            image: rosticsImage('desserts', 'maffin_shokoladny.jpg'),
          },
          {
            name: 'Чизкейк',
            description: 'Нежный сливочный чизкейк.',
            price: 229,
            grams: 120,
            image: rosticsImage('desserts', 'chizkeyk.jpg'),
          },
          {
            name: 'Мороженое рожок',
            description: 'Ванильное мороженое в вафельном рожке.',
            price: 119,
            grams: 90,
            image: rosticsImage('desserts', 'morozhenoe_rozhok.jpg'),
          },
          {
            name: 'Молочный коктейль',
            description: 'Охлаждённый молочный коктейль.',
            price: 199,
            grams: 300,
            image: rosticsImage('desserts', 'molochny_kokteyl.jpg'),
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
        dishes: [
          {
            name: 'Кола',
            description: 'Газированный напиток со вкусом колы.',
            price: 149,
            grams: 400,
            image: rosticsImage('drinks', 'kola.jpg'),
          },
          {
            name: 'Кола без сахара',
            description: 'Газированный напиток со вкусом колы без сахара.',
            price: 149,
            grams: 400,
            image: rosticsImage('drinks', 'kola_bez_sakhara.jpg'),
          },
          {
            name: 'Апельсиновый напиток',
            description: 'Газированный напиток со вкусом апельсина.',
            price: 149,
            grams: 400,
            image: rosticsImage('drinks', 'apelsinovy_napitok.jpg'),
          },
          {
            name: 'Лимонный напиток',
            description: 'Газированный лимонно-лаймовый напиток.',
            price: 149,
            grams: 400,
            image: rosticsImage('drinks', 'limonny_napitok.jpg'),
          },
          {
            name: 'Чай холодный',
            description: 'Охлаждённый чёрный чай.',
            price: 139,
            grams: 400,
            image: rosticsImage('drinks', 'chai_kholodny.jpg'),
          },
          {
            name: 'Вода без газа',
            description: 'Питьевая негазированная вода.',
            price: 119,
            grams: 500,
            image: rosticsImage('drinks', 'voda_bez_gaza.jpg'),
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
        dishes: [
          {
            name: 'Хинкали с говядиной',
            description: 'Сочные хинкали с говядиной и зеленью.',
            price: 390,
            grams: 350,
            image: hinkaliPointImage('khinkali_beef.png'),
          },
          {
            name: 'Хинкали с бараниной',
            description: 'Хинкали с рубленой бараниной и зеленью.',
            price: 490,
            grams: 350,
            image: hinkaliPointImage('khinkali_lamb.png'),
          },
          {
            name: 'Хинкали с сыром',
            description: 'Хинкали с грузинским сыром.',
            price: 420,
            grams: 330,
            image: hinkaliPointImage('khinkali_cheese.png'),
          },
          {
            name: 'Хинкали с картофелем и грибами',
            description: 'Хинкали с картофелем, грибами и зеленью.',
            price: 360,
            grams: 330,
            image: hinkaliPointImage('khinkali_potato_mushroom.png'),
          },
          {
            name: 'Хинкали с курицей',
            description: 'Хинкали с куриным фаршем и зеленью.',
            price: 390,
            grams: 340,
            image: hinkaliPointImage('khinkali_chicken.png'),
          },
          {
            name: 'Жареные хинкали с мясом',
            description: 'Обжаренные хинкали с мясной начинкой.',
            price: 450,
            grams: 360,
            image: hinkaliPointImage('khinkali_fried.png'),
          },
        ],
      },
      {
        name: 'Хачапури и выпечка',
        image: image.hot,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [10, 14, 30],
        dishes: [
          {
            name: 'Хачапури по-аджарски',
            description: 'Лодочка из теста с сыром и яйцом.',
            price: 590,
            grams: 350,
            image: hinkaliPointImage('khachapuri_adjarian.png'),
          },
          {
            name: 'Хачапури по-мегрельски',
            description: 'Закрытая лепёшка с сыром внутри и сверху.',
            price: 620,
            grams: 400,
            image: hinkaliPointImage('khachapuri_megruli.png'),
          },
          {
            name: 'Хачапури по-имеретински',
            description: 'Тонкая лепёшка с начинкой из сыра.',
            price: 570,
            grams: 360,
            image: hinkaliPointImage('khachapuri_imeruli.png'),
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
            image: hinkaliPointImage('achma.png'),
          },
          {
            name: 'Осетинский пирог с зеленью',
            description: 'Пирог с зеленью и рассольным сыром.',
            price: 740,
            grams: 450,
            image: hinkaliPointImage('ossetian_pie_greens.png'),
          },
          {
            name: 'Хачапури с зеленью',
            description: 'Лепёшка с сыром и ароматной зеленью.',
            price: 590,
            grams: 380,
            image: hinkaliPointImage('khachapuri_herbal.png'),
          },
        ],
      },
      {
        name: 'Салаты и закуски',
        image: image.salad,
        globalCategorySlug: 'snacks-salads',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 11, 12],
        dishes: [
          {
            name: 'Овощной салат по-грузински',
            description: 'Свежие томаты, огурцы, зелень и ореховая заправка.',
            price: 490,
            grams: 220,
            image: hinkaliPointImage('georgian_vegetable_salad.png'),
          },
          {
            name: 'Пхали из шпината',
            description: 'Шпинат с грецким орехом и грузинскими специями.',
            price: 390,
            grams: 160,
            image: hinkaliPointImage('pkhali_spinach.png'),
          },
          {
            name: 'Пхали из свёклы',
            description: 'Свёкла, грецкий орех, чеснок и зелень.',
            price: 390,
            grams: 160,
            image: hinkaliPointImage('pkhali_beet.png'),
          },
          {
            name: 'Рулетики из баклажанов',
            description: 'Баклажаны с ореховой начинкой и гранатом.',
            price: 520,
            grams: 180,
            image: hinkaliPointImage('eggplant_rolls.png'),
          },
          {
            name: 'Сациви из курицы',
            description: 'Курица в соусе из грецкого ореха и специй.',
            price: 590,
            grams: 200,
            image: hinkaliPointImage('chicken_satsivi.png'),
          },
          {
            name: 'Запечённый перец рамиро',
            description: 'Перец рамиро с надуги, зеленью и мятой.',
            price: 590,
            grams: 200,
            image: hinkaliPointImage('ramiro_pepper.png'),
          },
        ],
      },
      {
        name: 'Супы',
        image: image.hot,
        variantName: 'Порция',
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [6, 5, 8],
        dishes: [
          {
            name: 'Харчо',
            description:
              'Говяжий бульон, мясо, рис, томаты и грузинские специи.',
            price: 520,
            grams: 350,
            image: hinkaliPointImage('kharcho.png'),
          },
          {
            name: 'Чихиртма',
            description: 'Куриный суп с яйцом, зеленью и лёгкой кислинкой.',
            price: 490,
            grams: 350,
            image: hinkaliPointImage('chikhirtma.png'),
          },
          {
            name: 'Окрошка на мацони',
            description: 'Холодный суп на мацони с овощами и зеленью.',
            price: 550,
            grams: 350,
            image: hinkaliPointImage('okroshka_matsoni.png'),
          },
          {
            name: 'Окрошка на квасе',
            description: 'Холодный суп на квасе с овощами и зеленью.',
            price: 550,
            grams: 350,
            image: hinkaliPointImage('okroshka_kvass.png'),
          },
          {
            name: 'Суп с бараниной',
            description: 'Баранина, овощи и ароматный бульон.',
            price: 590,
            grams: 350,
            image: hinkaliPointImage('lamb_soup.png'),
          },
        ],
      },
      {
        name: 'Горячие блюда',
        image: image.hot,
        taste: TasteProfile.SAVORY,
        nutritionPer100g: [10, 9, 13],
        dishes: [
          {
            name: 'Оджахури со свининой',
            description: 'Свинина, картофель, лук и грузинские специи.',
            price: 790,
            grams: 300,
            image: hinkaliPointImage('ojakhuri_pork.png'),
          },
          {
            name: 'Лобио',
            description: 'Красная фасоль с пряностями, кинзой и сулугуни.',
            price: 640,
            grams: 280,
            image: hinkaliPointImage('lobio.png'),
          },
          {
            name: 'Чахохбили из курицы',
            description: 'Курица, томаты, лук и зелень.',
            price: 690,
            grams: 300,
            image: hinkaliPointImage('chakhokhbili_chicken.png'),
          },
          {
            name: 'Долма',
            description: 'Виноградные листья с мясной начинкой и мацони.',
            price: 760,
            grams: 250,
            image: hinkaliPointImage('dolma.png'),
          },
          {
            name: 'Люля-кебаб из курицы',
            description: 'Куриный люля-кебаб с зеленью и соусом.',
            price: 790,
            grams: 300,
            image: hinkaliPointImage('chicken_lula_kebab.png'),
          },
          {
            name: 'Шашлык из свинины',
            description: 'Свинина на гриле с маринованным луком.',
            price: 870,
            grams: 300,
            image: hinkaliPointImage('pork_shashlik.png'),
          },
        ],
      },
      {
        name: 'Десерты',
        image: image.dessert,
        globalCategorySlug: 'desserts',
        taste: TasteProfile.SWEET,
        nutritionPer100g: [5, 14, 42],
        dishes: [
          {
            name: 'Медовик',
            description: 'Медовые коржи со сливочным кремом.',
            price: 530,
            grams: 150,
            image: hinkaliPointImage('medovik.png'),
          },
          {
            name: 'Пахлава',
            description: 'Слоёный десерт с орехами и мёдом.',
            price: 430,
            grams: 120,
            image: hinkaliPointImage('pakhlava.png'),
          },
          {
            name: 'Наполеон с клубникой',
            description: 'Слоёный торт с кремом и клубникой.',
            price: 520,
            grams: 150,
            image: hinkaliPointImage('napoleon_strawberry.png'),
          },
          {
            name: 'Чурчхела',
            description: 'Орехи в загущённом виноградном соке.',
            price: 290,
            grams: 100,
            image: hinkaliPointImage('churchkhela.png'),
          },
          {
            name: 'Варенье к чаю',
            description: 'Домашнее ягодное варенье.',
            price: 190,
            grams: 80,
            image: hinkaliPointImage('cherry_jam.png'),
          },
          {
            name: 'Варенье сливовое',
            description: 'Ароматное варенье из спелых слив.',
            price: 190,
            grams: 80,
            image: hinkaliPointImage('plum_jam.png'),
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

  for (const [restaurantSlug, imageMappings] of Object.entries(
    existingDishImageMappings,
  )) {
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug: restaurantSlug },
      select: { id: true },
    });
    if (!restaurant) continue;

    const restaurantMenus = await prisma.menu.findMany({
      where: { restaurantId: restaurant.id },
      select: { categories: { select: { id: true } } },
    });
    const categoryIds = restaurantMenus.flatMap(({ categories }) =>
      categories.map(({ id }) => id),
    );
    if (categoryIds.length === 0) continue;

    const existingItems = await prisma.menuItem.findMany({
      where: {
        name: { in: Object.keys(imageMappings) },
        categoryId: { in: categoryIds },
      },
      select: { id: true, name: true, image: true },
    });
    for (const item of existingItems) {
      const itemImage = imageMappings[item.name];
      if (item.image !== itemImage) {
        await prisma.menuItem.update({
          where: { id: item.id },
          data: { image: itemImage },
        });
      }
    }
  }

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

    const orderedCategoryIds: string[] = [];
    for (const section of restaurantSeed.sections) {
      let category = await prisma.menuCategory.findFirst({
        where: { menuId: menu.id, name: section.name },
        select: { id: true, position: true },
      });

      if (!category && section.renameExistingFrom?.length) {
        const existingCategory = await prisma.menuCategory.findFirst({
          where: {
            menuId: menu.id,
            name: { in: section.renameExistingFrom },
          },
          select: { id: true, position: true },
        });
        if (existingCategory) {
          category = await prisma.menuCategory.update({
            where: { id: existingCategory.id },
            data: { name: section.name },
            select: { id: true, position: true },
          });
        }
      }

      if (!category) {
        const existingCategories = await prisma.menuCategory.findMany({
          where: { menuId: menu.id },
          select: { position: true, categoryId: true },
        });
        const usedPositions = new Set(
          existingCategories.map(({ position }) => position),
        );
        let nextPosition = 1;
        while (usedPositions.has(nextPosition)) nextPosition += 1;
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

      orderedCategoryIds.push(category.id);

      for (const dishName of section.moveExistingDishNames ?? []) {
        const existingDish = await prisma.menuItem.findFirst({
          where: {
            name: dishName,
            category: { menuId: menu.id },
          },
          select: { id: true, categoryId: true },
        });
        if (existingDish && existingDish.categoryId !== category.id) {
          await prisma.menuItem.update({
            where: { id: existingDish.id },
            data: { categoryId: category.id },
          });
        }
      }

      const existingItems = await prisma.menuItem.findMany({
        where: { categoryId: category.id },
        select: { id: true, name: true, image: true },
      });
      const existingByName = new Map(
        existingItems.map((item) => [item.name, item]),
      );
      for (const dish of section.dishes) {
        const existingItem = existingByName.get(dish.name);
        if (existingItem) {
          if (dish.image && existingItem.image !== dish.image) {
            await prisma.menuItem.update({
              where: { id: existingItem.id },
              data: { image: dish.image },
            });
          }
          continue;
        }

        const [proteinPer100g, fatPer100g, carbsPer100g] =
          section.nutritionPer100g;
        const caloriesPer100g = Math.round(
          proteinPer100g * 4 + fatPer100g * 9 + carbsPer100g * 4,
        );
        const factor = dish.grams / 100;
        const createdItem = await prisma.menuItem.create({
          data: {
            name: dish.name,
            description: dish.description,
            image: dish.image ?? section.image,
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
          select: { id: true, name: true, image: true },
        });
        existingByName.set(dish.name, createdItem);
        addedDishes += 1;
      }
    }

    for (const categoryName of restaurantSeed.removeEmptyCategoryNames ?? []) {
      const obsoleteCategory = await prisma.menuCategory.findFirst({
        where: { menuId: menu.id, name: categoryName },
        select: { id: true },
      });
      if (obsoleteCategory) {
        const itemCount = await prisma.menuItem.count({
          where: { categoryId: obsoleteCategory.id },
        });
        if (itemCount === 0) {
          await prisma.menuCategory.delete({
            where: { id: obsoleteCategory.id },
          });
        }
      }
    }

    const categoryCount = await prisma.menuCategory.count({
      where: { menuId: menu.id },
    });
    if (categoryCount === orderedCategoryIds.length) {
      for (const [index, categoryId] of orderedCategoryIds.entries()) {
        await prisma.menuCategory.update({
          where: { id: categoryId },
          data: { position: -(index + 1) },
        });
      }
      for (const [index, categoryId] of orderedCategoryIds.entries()) {
        await prisma.menuCategory.update({
          where: { id: categoryId },
          data: { position: index + 1 },
        });
      }
    }
  }
  if (addedCategories || addedDishes) {
    console.info(
      `Расширение меню: добавлено разделов — ${addedCategories}, блюд — ${addedDishes}. Цены и КБЖУ — демонстрационные оценки.`,
    );
  }
}
