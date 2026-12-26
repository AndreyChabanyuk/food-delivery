import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { seedExpandedRestaurantMenus } from './seed-restaurant-menus';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  const [restaurantCount, categoryCount, cuisineCount, orderCount] =
    await Promise.all([
      prisma.restaurant.count(),
      prisma.category.count(),
      prisma.cuisine.count(),
      prisma.order.count(),
    ]);

  if (restaurantCount || categoryCount || cuisineCount || orderCount) {
    console.info(
      'Полный seed пропущен: база уже содержит каталог или заказы. Добавляю только недостающие демо-позиции меню, существующие записи не перезаписываются.',
    );
    await seedExpandedRestaurantMenus(prisma);
    return;
  }

  // The full catalog initializes an empty database; existing databases only receive missing demo menu rows below.
  /* Кухни */
  await prisma.user.upsert({
    where: { email: 'test@test.com' },
    update: {},
    create: {
      email: 'test@test.com',
      password: '1234',
      emailVerified: true,
    },
  });

  const burgersCategory = await prisma.category.create({
    data: {
      name: 'Бургеры',
      slug: 'burgers',
      image: '/images/categories/icons/burger.svg',
      showOnHome: true,
      position: 0,
    },
  });
  const drinksCategory = await prisma.category.create({
    data: {
      name: 'Напитки',
      slug: 'drinks',
      image: '/images/categories/icons/drinks.svg',
      showOnHome: true,
      position: 8,
    },
  });
  const dessertsCategory = await prisma.category.create({
    data: {
      name: 'Десерты',
      slug: 'desserts',
      image: '/images/categories/icons/sweets.svg',
      showOnHome: true,
      position: 9,
    },
  });
  const pizzaCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Пиццы',
      slug: 'pizza',
      image: '/images/categories/icons/pizza.svg',
      showOnHome: true,
      position: 1,
    },
  });
  const rollsCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Роллы',
      slug: 'rolls',
      image: '/images/categories/icons/sushi-rolls.svg',
      showOnHome: true,
      position: 2,
    },
  });
  const snacksSaladsCategory = await prisma.category.create({
    data: {
      name: 'Закуски и салаты',
      slug: 'snacks-salads',
      image: '/images/categories/icons/1f35f.svg',
      showOnHome: true,
      position: 5,
    },
  });
  const sousesCategory = await prisma.category.create({
    data: {
      name: 'Соусы',
      slug: 'souses',
    },
  });
  const maffinsCategory = await prisma.category.create({
    data: {
      name: 'Маффины',
      slug: 'maffins',
    },
  });
  const toastsCategory = await prisma.category.create({
    data: {
      name: 'Тосты',
      slug: 'toasts',
    },
  });
  const hinkaliCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Хинкали',
      slug: 'hinkali',
      image: '/images/categories/icons/khinkali.svg',
      showOnHome: true,
      position: 6,
    },
  });
  const hashbrownCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Хашбрауны',
      slug: 'hashbrowns',
    },
  });
  const omletteCategory = await prisma.category.create({
    data: {
      name: 'Омлеты',
      slug: 'omlette',
    },
  });
  const syrnikiCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Сырники',
      slug: 'syrniki',
    },
  });
  const japaneseCuisine = await prisma.cuisine.create({
    data: {
      name: 'Японская кухня',
    },
  });
  const americanCuisine = await prisma.cuisine.create({
    data: {
      name: 'Американская кухня',
    },
  });
  const georgianCuisine = await prisma.cuisine.create({
    data: {
      name: 'Грузинская кухня',
    },
  });
  const italianCuisine = await prisma.cuisine.create({
    data: {
      name: 'Итальянская кухня',
    },
  });
  /* Рестораны */

  const vkusnoITochka = await prisma.restaurant.create({
    data: {
      name: 'Вкусно и точка',
      slug: 'vkusno-i-tochka',
      image: '/images/restaurants/VkusnoITochka.svg',
      rating: 4.8,
      ratingCount: 12000,
      deliveryMinMinutes: 20,
      deliveryMaxMinutes: 30,
      tags: ['Бургеры', 'Картошка', 'Напитки'],
      cuisines: {
        connect: [{ id: americanCuisine.id }],
      },
    },
  });
  const dodoPizza = await prisma.restaurant.create({
    data: {
      name: 'Dodo Pizza',
      slug: 'dodo-pizza',
      image: '/images/restaurants/DodoPizza.svg',
      rating: 4.7,
      ratingCount: 8000,
      deliveryMinMinutes: 25,
      deliveryMaxMinutes: 35,
      tags: ['Пицца', 'Закуски', 'Напитки'],
      cuisines: {
        connect: [{ id: italianCuisine.id }],
      },
    },
  });
  const tanuki = await prisma.restaurant.create({
    data: {
      name: 'Тануки',
      slug: 'tanuki',
      image: '/images/restaurants/TanukiAppIcon.webp',
      rating: 4.8,
      ratingCount: 6000,
      deliveryMinMinutes: 30,
      deliveryMaxMinutes: 40,
      tags: ['Суши', 'Роллы', 'WOK'],
      cuisines: {
        connect: [{ id: japaneseCuisine.id }],
      },
    },
  });

  const hinkaliPoint = await prisma.restaurant.create({
    data: {
      name: 'Хинкали Point',
      slug: 'hinkali-point',
      image: '/images/restaurants/HinkaliPoint.png',
      rating: 4.6,
      ratingCount: 4000,
      deliveryMinMinutes: 30,
      deliveryMaxMinutes: 40,
      tags: ['Хинкали', 'Грузинская кухня'],
      cuisines: {
        connect: [{ id: georgianCuisine.id }],
      },
    },
  });

  const sushiWok = await prisma.restaurant.create({
    data: {
      name: 'Суши Вок',
      slug: 'sushi-wok',
      image: '/images/restaurants/SushiWok.svg',
      rating: 4.7,
      ratingCount: 3200,
      deliveryMinMinutes: 25,
      deliveryMaxMinutes: 40,
      tags: ['Суши', 'Роллы', 'WOK'],
      cuisines: { connect: [{ id: japaneseCuisine.id }] },
    },
  });
  const burgerKing = await prisma.restaurant.create({
    data: {
      name: 'Бургер Кинг',
      slug: 'burger-king',
      image: '/images/restaurants/BurgerKing.svg',
      rating: 4.6,
      ratingCount: 5100,
      deliveryMinMinutes: 25,
      deliveryMaxMinutes: 40,
      tags: ['Бургеры', 'Картофель', 'Закуски'],
      cuisines: { connect: [{ id: americanCuisine.id }] },
    },
  });
  const rostics = await prisma.restaurant.create({
    data: {
      name: 'Ростикс',
      slug: 'rostics',
      image: '/images/restaurants/Rostics.svg',
      rating: 4.5,
      ratingCount: 4300,
      deliveryMinMinutes: 25,
      deliveryMaxMinutes: 40,
      tags: ['Курица', 'Бургеры', 'Картофель'],
      cuisines: { connect: [{ id: americanCuisine.id }] },
    },
  });

  /* Время работы */

  await prisma.restaurantHours.createMany({
    data: [
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 1,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 2,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 3,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 4,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 5,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 6,
        openTime: '10:00',
        closeTime: '02:00',
      },
      {
        restaurantId: vkusnoITochka.id,
        dayOfWeek: 7,
        openTime: '10:00',
        closeTime: '02:00',
      },
    ],
  });
  await prisma.restaurantHours.createMany({
    data: [
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 1,
        openTime: '09:00',
        closeTime: '22:00',
      },
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 2,
        openTime: '09:00',
        closeTime: '22:00',
      },
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 3,
        openTime: '09:00',
        closeTime: '22:00',
      },
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 4,
        openTime: '09:00',
        closeTime: '22:00',
      },
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 5,
        openTime: '09:00',
        closeTime: '22:00',
      },
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 6,
        openTime: '09:00',
        closeTime: '23:30',
      },
      {
        restaurantId: dodoPizza.id,
        dayOfWeek: 7,
        openTime: '09:00',
        closeTime: '23:30',
      },
    ],
  });
  await prisma.restaurantHours.createMany({
    data: [
      {
        restaurantId: tanuki.id,
        dayOfWeek: 1,
        openTime: '09:00',
        closeTime: '23:00',
      },
      {
        restaurantId: tanuki.id,
        dayOfWeek: 2,
        openTime: '09:00',
        closeTime: '23:00',
      },
      {
        restaurantId: tanuki.id,
        dayOfWeek: 3,
        openTime: '09:00',
        closeTime: '23:00',
      },
      {
        restaurantId: tanuki.id,
        dayOfWeek: 4,
        openTime: '09:00',
        closeTime: '23:00',
      },
      {
        restaurantId: tanuki.id,
        dayOfWeek: 5,
        openTime: '09:00',
        closeTime: '23:00',
      },
      {
        restaurantId: tanuki.id,
        dayOfWeek: 6,
        openTime: '10:00',
        closeTime: '00:00',
      },
      {
        restaurantId: tanuki.id,
        dayOfWeek: 7,
        openTime: '10:00',
        closeTime: '00:00',
      },
    ],
  });
  await prisma.restaurantHours.createMany({
    data: [
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 1,
        openTime: '10:00',
        closeTime: '22:00',
      },
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 2,
        openTime: '10:00',
        closeTime: '22:00',
      },
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 3,
        openTime: '10:00',
        closeTime: '22:00',
      },
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 4,
        openTime: '10:00',
        closeTime: '22:00',
      },
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 5,
        openTime: '10:00',
        closeTime: '22:00',
      },
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 6,
        openTime: '11:00',
        closeTime: '00:00',
      },
      {
        restaurantId: hinkaliPoint.id,
        dayOfWeek: 7,
        openTime: '11:00',
        closeTime: '00:00',
      },
    ],
  });

  /* Меню и Меню категорий */

  /* Меню Вкусно — и точка */

  // Основное меню
  const mcMainMenu = await prisma.menu.create({
    data: {
      name: 'Основное меню',
      restaurantId: vkusnoITochka.id,
    },
  });

  const newItemsMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'Новинки',
      position: 2,
      menuId: mcMainMenu.id,
    },
  });
  const colaCherry = await prisma.menuItem.create({
    data: {
      name: 'Кола со вкусом вишни',
      description:
        'Прохладительный газированный напиток на основе Колы с добавлением сиропа со вкусом вишни.',
      image: '/images/home/cherry-cola.webp',
      categoryId: newItemsMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.3л',
        price: 125,
        menuItemId: colaCherry.id,
      },
      {
        name: 'Маленький 0.5л',
        price: 150,
        menuItemId: colaCherry.id,
      },
      {
        name: 'Маленький 0.8л',
        price: 185,
        menuItemId: colaCherry.id,
      },
    ],
  });
  const atlanticBurgerSesame = await prisma.menuItem.create({
    data: {
      name: 'Антлатик Бургер Кунжутный',
      description:
        'Бургер с вкуснейшей креветочной котлетой на горячей булочке с кусочком нежного сыра Чеддер, салатом и новым кунжутным соусом, который идеально сочетается с котлетой из креветок',
      image: 'url',
      categoryId: newItemsMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 250,
      menuItemId: atlanticBurgerSesame.id,
    },
  });

  const burgersMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'Бургеры',
      position: 1,
      menuId: mcMainMenu.id,
      image: '/images/categories/Burgers.png',

      categoryId: burgersCategory.id,
    },
  });

  const bigSpeshial = await prisma.menuItem.create({
    data: {
      name: 'Биг спешиал',
      description:
        'Это неповторимый сандвич с большим рубленым бифштексом из 100% отборной говядины на большой булочке с кунжутом. Особенный вкус сандвичу придают три кусочка сыра Эмменталь, два ломтика помидора, свежий салат, лук и соус с дымком.',
      image: 'url',
      categoryId: burgersMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 280,
      menuItemId: bigSpeshial.id,
    },
  });

  const bigHit = await prisma.menuItem.create({
    data: {
      name: 'Биг хит',
      description:
        'Легендарный бургер с двумя рублеными бифштексами из 100% говядины, маринованными огурчиками, свежим салатом «Айсберг», ломтиком плавленого сыра Чеддер и специальным соусом «Биг Хит» на новой булочке с двумя видами кунжута',
      image: '/images/home/big-hit-burger.webp',
      categoryId: burgersMcDonalds.id,
    },
  });

  const bigHitVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 225,
      menuItemId: bigHit.id,
    },
  });
  const bigHitGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Добавки',
      variantId: bigHitVariant.id,
      minSelect: 0,
      maxSelect: 5,
    },
  });
  await prisma.modifier.createMany({
    data: [
      {
        name: 'Доп. котлета',
        price: 80,
        groupId: bigHitGroup.id,
      },
      {
        name: 'Доп. сыр',
        price: 40,
        groupId: bigHitGroup.id,
      },
      { name: 'Лук', price: 0, groupId: bigHitGroup.id },
    ],
  });
  const chickenBurger = await prisma.menuItem.create({
    data: {
      name: 'Чикенбургер',
      description:
        'Обжаренная куриная котлета из сочного куриного мяса, панированная в сухарях, которая подается на карамелизованной булочке, заправленной свежим салатом и специальным соусом',
      image: 'url',
      categoryId: burgersMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 80,
      menuItemId: chickenBurger.id,
    },
  });
  const hamburger = await prisma.menuItem.create({
    data: {
      name: 'Гамбургер',
      description:
        'Рубленый бифштекс из натуральной цельной говядины на карамелизованной булочке, заправленной горчицей, кетчупом, луком и кусочком маринованного огурчика',
      image: 'url',
      categoryId: burgersMcDonalds.id,
    },
  });
  const hamburgerVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 80,
      menuItemId: hamburger.id,
    },
  });
  const chipotleDeluxe = await prisma.menuItem.create({
    data: {
      name: 'Гранд де Люкс Чипотл',
      description:
        'Сочный бифштекс из натуральной говядины, приготовленный на гриле, карамелизованная булочка с кунжутом, нежный сыр Чеддер, свежий салат, кусочек помидора, свежий лук, маринованные огурчики, соус Традиционный, горчица и специальный томатный соус Чипотл с частичками перца чили и паприки, добавляющими бургеру пикантности и легкой остроты.',
      image: 'url',
      categoryId: burgersMcDonalds.id,
    },
  });
  const chipotleDeluxeVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 310,
      menuItemId: chipotleDeluxe.id,
    },
  });
  const chipotleDeluxeGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Добавки',
      variantId: chipotleDeluxeVariant.id,
      minSelect: 0,
      maxSelect: 5,
    },
  });
  await prisma.modifier.createMany({
    data: [
      {
        name: 'Доп. котлета',
        price: 80,
        groupId: chipotleDeluxeGroup.id,
      },
      {
        name: 'Доп. сыр',
        price: 40,
        groupId: chipotleDeluxeGroup.id,
      },
      { name: 'Лук', price: 0, groupId: chipotleDeluxeGroup.id },
    ],
  });
  const snacksMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'Картофель, снеки и салаты',
      position: 3,
      menuId: mcMainMenu.id,
      image: '/images/categories/Salads.png',
      categoryId: snacksSaladsCategory.id,
    },
  });
  const frenchFries = await prisma.menuItem.create({
    data: {
      name: 'Картофель Фри',
      description:
        'Вкусные, обжаренные в растительном фритюре и слегка посоленные палочки картофеля.',
      image: '/images/home/french-fries.webp',
      categoryId: snacksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленькая',
        price: 110,
        menuItemId: frenchFries.id,
      },
      {
        name: 'Средняя',
        price: 135,
        menuItemId: frenchFries.id,
      },
      {
        name: 'Большая',
        price: 165,
        menuItemId: frenchFries.id,
      },
    ],
  });
  const nuggets = await prisma.menuItem.create({
    data: {
      name: 'Наггетсы',
      description:
        'Наггетсы – это сочное 100% белое куриное мясо в хрустящей панировке со специями. Только натуральная курочка без искусственных красителей и ароматизаторов и без консервантов.',
      image: 'url',
      categoryId: snacksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: '3 штуки',
        price: 90,
        menuItemId: nuggets.id,
      },
      {
        name: '6 штук',
        price: 130,
        menuItemId: nuggets.id,
      },
      {
        name: '12 штук',
        price: 185,
        menuItemId: nuggets.id,
      },
    ],
  });
  const caesarSalad = await prisma.menuItem.create({
    data: {
      name: 'Салат Цезарь',
      description:
        'Хрустящие листья салата айсберг, сочные томаты черри, тертый сыр пармезан и нежнейшие куриные стрипсы.',
      image: '/images/home/caesar-salad.webp',
      categoryId: snacksMcDonalds.id,
    },
  });
  const caesarSaladVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 235,
      menuItemId: caesarSalad.id,
    },
  });

  const drinksMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'Напитки',
      position: 4,
      menuId: mcMainMenu.id,
      image: '/images/categories/Drinks.png',
      categoryId: drinksCategory.id,
    },
  });
  const dobriyCola = await prisma.menuItem.create({
    data: {
      name: 'Добрый кола',
      description: 'Прохладительный газированный напиток',
      image: 'url',
      categoryId: drinksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.3л',
        price: 110,
        menuItemId: dobriyCola.id,
      },
      {
        name: 'Средний 0.5л',
        price: 140,
        menuItemId: dobriyCola.id,
      },
      {
        name: 'Большой 0.8л',
        price: 170,
        menuItemId: dobriyCola.id,
      },
    ],
  });
  const americano = await prisma.menuItem.create({
    data: {
      name: 'Американо',
      description:
        'Ароматный кофе Эспрессо с золотистой пеночкой с добавлением горячей воды',
      image: 'url',
      categoryId: drinksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.2л',
        price: 90,
        menuItemId: americano.id,
      },
      {
        name: 'Средний 0.5л',
        price: 120,
        menuItemId: americano.id,
      },
      {
        name: 'Большой 0.8л',
        price: 150,
        menuItemId: americano.id,
      },
    ],
  });
  const capuchino = await prisma.menuItem.create({
    data: {
      name: 'Капучино',
      description:
        'Молочный напиток с тонким ароматом эспрессо и плотной шапкой молочной пены',
      image: 'url',
      categoryId: drinksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.2л',
        price: 110,
        menuItemId: capuchino.id,
      },
      {
        name: 'Средний 0.5л',
        price: 140,
        menuItemId: capuchino.id,
      },
      {
        name: 'Большой 0.8л',
        price: 170,
        menuItemId: capuchino.id,
      },
    ],
  });
  const liptonTeaGreen = await prisma.menuItem.create({
    data: {
      name: 'Липтон зеленый',
      description: 'Прохладительный напиток',
      image: 'url',
      categoryId: drinksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.3л',
        price: 110,
        menuItemId: liptonTeaGreen.id,
      },
      {
        name: 'Средний 0.5л',
        price: 140,
        menuItemId: liptonTeaGreen.id,
      },
      {
        name: 'Большой 0.8л',
        price: 170,
        menuItemId: liptonTeaGreen.id,
      },
    ],
  });
  const desertsMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'Десерты',
      position: 5,
      menuId: mcMainMenu.id,
      image: '/images/categories/Deserts.png',
      categoryId: dessertsCategory.id,
    },
  });
  const cookieWhiteChocolate = await prisma.menuItem.create({
    data: {
      name: 'Печенье Белый шоколад',
      description: 'Песочное печенье с кусочками белого шоколада',
      image: 'url',
      categoryId: desertsMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 115,
      menuItemId: cookieWhiteChocolate.id,
    },
  });
  const strawberryCreamPie = await prisma.menuItem.create({
    data: {
      name: 'Пирожок Клубника со сливками',
      description:
        'Хрустящий пирожок с сочной начинкой из спелой клубники и нежного сливочного кремчиза',
      image: '/images/home/strawberry-cream-pie.webp',
      categoryId: desertsMcDonalds.id,
    },
  });
   
  
  const strawberryCreamPieVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 95,
      menuItemId: strawberryCreamPie.id,
    },
  });
  const sauseMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'СоусЫ',
      position: 6,
      menuId: mcMainMenu.id,
      image: '/images/categories/Souse.png',
      categoryId: sousesCategory.id,
    },
  });
  const cheeseSause = await prisma.menuItem.create({
    data: {
      name: 'Сырный соус',
      description:
        'Нежнейший сырный соус с кремовой бархатистой текстурой, моментально тающей во рту. Его вкус насыщенный, сливочный, с ярко выраженным сырным акцентом.',
      image: 'url',
      categoryId: sauseMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 60,
      menuItemId: cheeseSause.id,
    },
  });
  const ketchupSause = await prisma.menuItem.create({
    data: {
      name: 'Кетчуп',
      description:
        'Классический томатный кетчуп — обладает ярким и насыщенным вкусом, сочетающим в себе сладость и кислинку.',
      image: 'url',
      categoryId: sauseMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 60,
      menuItemId: ketchupSause.id,
    },
  });

  // Завтрак меню
  const mcBreakfastMenu = await prisma.menu.create({
    data: {
      name: 'Завтрак меню',
      restaurantId: vkusnoITochka.id,
    },
  });

  const maffins = await prisma.menuCategory.create({
    data: {
      name: 'Маффины',
      position: 1,
      menuId: mcBreakfastMenu.id,
      image: '/images/categories/Maffins.png',
      categoryId: maffinsCategory.id,
    },
  });
  const doubleMaffinPork = await prisma.menuItem.create({
    data: {
      name: 'Двойной маффин с яйцом и свиной котлетой',
      description:
        'Двойной Маффин с яйцом и свиной котлетой - нежная горячая булочка с яйцом, двумя аппетитными котлетами из свинины и двумя ломтиками сыра «Чеддер». Продукт доступен только во время Завтрака.',
      image: 'url',
      categoryId: maffins.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 135,
      menuItemId: doubleMaffinPork.id,
    },
  });

  const doubleMaffinBecon = await prisma.menuItem.create({
    data: {
      name: 'Двойной маффин с яйцом и беконом',
      description:
        'Маффин с яйцом и беконом - это нежная горячая булочка с яйцом, ломтиком сыра «Чеддер» и аппетитным жареным беконом. Продукт доступен только во время завтрака.',
      image: 'url',
      categoryId: maffins.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 155,
      menuItemId: doubleMaffinBecon.id,
    },
  });

  const desertsMcDonaldsBreakfast = await prisma.menuCategory.create({
    data: {
      name: 'Десерты',
      position: 2,
      menuId: mcBreakfastMenu.id,
      image: '/images/categories/Deserts.png',
      categoryId: dessertsCategory.id,
    },
  });
  const cottageCheeseRoll = await prisma.menuItem.create({
    data: {
      name: 'Рулетик с творогом',
      description:
        'Рулетики с творогом, изюмом и курагой - это три хрустящих рулетика с начинкой из натурального творога с изюмом и кусочками кураги. Продукт доступен только во время завтрака.',
      image: 'url',
      categoryId: desertsMcDonaldsBreakfast.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 115,
      menuItemId: cottageCheeseRoll.id,
    },
  });
  const cottageCheeseChocolate = await prisma.menuItem.create({
    data: {
      name: 'Рулетик с творогом и шоколадом',
      description:
        'Рулетики с творогом, изюмом и курагой - это три хрустящих рулетика с начинкой из натурального творога с изюмом и кусочками кураги. Продукт доступен только во время завтрака.',
      image: 'url',
      categoryId: desertsMcDonaldsBreakfast.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 125,
      menuItemId: cottageCheeseChocolate.id,
    },
  });
  const rollsMcDonaldsBreakfast = await prisma.menuCategory.create({
    data: {
      name: 'Роллы',
      position: 3,
      menuId: mcBreakfastMenu.id,
      image: '/images/categories/Rolls.png',
      categoryId: rollsCategoryGlobal.id,
    },
  });
  const freshRoll = await prisma.menuItem.create({
    data: {
      name: 'Фреш ролл',
      description:
        'Фреш Ролл - это ролл с салатом Айсберг и томатом в сочетании с пышным омлетом, свиной котлетой и ломтиком сыра Чеддер в ароматной пшеничной лепешке, заправленной соусом из горчицы и хрена.',
      image: 'url',
      categoryId: rollsMcDonaldsBreakfast.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 155,
      menuItemId: freshRoll.id,
    },
  });
  const toastsMcDonaldsBreakfast = await prisma.menuCategory.create({
    data: {
      name: 'Тосты',
      position: 4,
      menuId: mcBreakfastMenu.id,
      image: '/images/categories/Toasts.png',
      categoryId: toastsCategory.id,
    },
  });
  const toastHam = await prisma.menuItem.create({
    data: {
      name: 'Тост в ветчиной',
      description:
        'Тост с ветчиной и сыром - карамелизованная булочка с ломтиком ветчины и двумя ломтиками плавленного сыра «Чеддер». Продукт доступен только во время Завтрака.',
      image: 'url',
      categoryId: toastsMcDonaldsBreakfast.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 90,
      menuItemId: toastHam.id,
    },
  });
  const toastRoastBeef = await prisma.menuItem.create({
    data: {
      name: 'Тост с ростбифом',
      description:
        'Тост с ростбифом - это карамелизованная булочка с ломтиком ростбифа и двумя ломтиками плавленного сыра Чеддер.',
      image: 'url',
      categoryId: toastsMcDonaldsBreakfast.id,
    },
  });
  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 115,
      menuItemId: toastRoastBeef.id,
    },
  });
  const drinksMcDonaldsBreakfast = await prisma.menuCategory.create({
    data: {
      name: 'Напитки',
      position: 5,
      menuId: mcBreakfastMenu.id,
      image: '/images/categories/Drinks.png',
      categoryId: drinksCategory.id,
    },
  });
  const capuchinoBreakfast = await prisma.menuItem.create({
    data: {
      name: 'Капучино',
      description:
        'Капучино - это ароматный Эспрессо с добавлением взбитого молока и плотной шапкой молочной пены, сверху посыпанный шоколадной пудрой или корицей.',
      image: 'url',
      categoryId: drinksMcDonaldsBreakfast.id,
    },
  });

  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.2л',
        price: 110,
        menuItemId: capuchinoBreakfast.id,
      },
      {
        name: 'Средний 0.5л',
        price: 140,
        menuItemId: capuchinoBreakfast.id,
      },
      {
        name: 'Большой 0.8л',
        price: 170,
        menuItemId: capuchinoBreakfast.id,
      },
    ],
  });
  const americanoBreakfast = await prisma.menuItem.create({
    data: {
      name: 'Американо',
      description: 'Классический свежемолотый черный кофе Американо.',
      image: 'url',
      categoryId: drinksMcDonaldsBreakfast.id,
    },
  });
  await prisma.menuItemVariant.createMany({
    data: [
      {
        name: 'Маленький 0.2л',
        price: 90,
        menuItemId: americanoBreakfast.id,
      },
      {
        name: 'Средний 0.5л',
        price: 120,
        menuItemId: americanoBreakfast.id,
      },
      {
        name: 'Большой 0.8л',
        price: 150,
        menuItemId: americanoBreakfast.id,
      },
    ],
  });

  /* Тануки меню */

  //  Основное меню
  const tanukiMainMenu = await prisma.menu.create({
    data: {
      name: 'Основное меню',
      restaurantId: tanuki.id,
    },
  });

  const rollsTanuki = await prisma.menuCategory.create({
    data: {
      name: 'Роллы',
      position: 1,
      menuId: tanukiMainMenu.id,
      image: '/images/categories/Rolls.png',
      categoryId: rollsCategoryGlobal.id,
    },
  });

  const philadelphia = await prisma.menuItem.create({
    data: {
      name: 'Филадельфия',
      description: 'Лосось, сливочный сыр, рис',
      image: '/images/home/philadelphia-rolls.webp',
      categoryId: rollsTanuki.id,
    },
  });

  const philadelphiaVariant = await prisma.menuItemVariant.create({
    data: {
      name: '8 шт',
      price: 450,
      menuItemId: philadelphia.id,
    },
  });

  /* 🔥 Modifier: соусы к роллам */

  const sauceGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Соусы',
      variantId: philadelphiaVariant.id,
      minSelect: 0,
      maxSelect: 2,
    },
  });

  await prisma.modifier.createMany({
    data: [
      { name: 'Соевый соус', price: 0, groupId: sauceGroup.id },
      { name: 'Спайси соус', price: 30, groupId: sauceGroup.id },
      { name: 'Терияки', price: 40, groupId: sauceGroup.id },
    ],
  });

  const california = await prisma.menuItem.create({
    data: {
      name: 'Калифорния',
      description: 'Краб, авокадо, огурец',
      image: 'url',
      categoryId: rollsTanuki.id,
    },
  });

  await prisma.menuItemVariant.create({
    data: {
      name: '8 шт',
      price: 400,
      menuItemId: california.id,
    },
  });

  // Горячее
  const hotTanuki = await prisma.menuCategory.create({
    data: {
      name: 'Горячее',
      position: 2,
      menuId: tanukiMainMenu.id,
      image: '/images/categories/HotEat.png',
    },
  });

  const teriyakiChicken = await prisma.menuItem.create({
    data: {
      name: 'Курица терияки',
      description: 'Курица с рисом в соусе терияки',
      image: 'url',
      categoryId: hotTanuki.id,
    },
  });

  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 520,
      menuItemId: teriyakiChicken.id,
    },
  });

  const sushiWokMenu = await prisma.menu.create({
    data: { name: 'Основное меню', restaurantId: sushiWok.id },
  });
  const sushiWokRolls = await prisma.menuCategory.create({
    data: {
      name: 'Роллы',
      position: 1,
      menuId: sushiWokMenu.id,
      image: '/images/categories/Rolls.png',
      categoryId: rollsCategoryGlobal.id,
    },
  });
  const sushiWokPhiladelphia = await prisma.menuItem.create({
    data: {
      name: 'Филадельфия',
      description: 'Лосось, сливочный сыр и рис.',
      image: '/images/home/philadelphia-rolls.webp',
      categoryId: sushiWokRolls.id,
    },
  });
  const sushiWokPhiladelphiaVariant = await prisma.menuItemVariant.create({
    data: {
      name: '8 шт',
      price: 390,
      menuItemId: sushiWokPhiladelphia.id,
    },
  });

  const burgerKingMenu = await prisma.menu.create({
    data: { name: 'Основное меню', restaurantId: burgerKing.id },
  });
  const burgerKingMenuCategory = await prisma.menuCategory.create({
    data: {
      name: 'Бургеры',
      position: 1,
      menuId: burgerKingMenu.id,
      image: '/images/categories/Burgers.png',
      categoryId: burgersCategory.id,
    },
  });
  const burgerKingSidesCategory = await prisma.menuCategory.create({
    data: {
      name: 'Картофель и закуски',
      position: 2,
      menuId: burgerKingMenu.id,
      image: '/images/categories/Salads.png',
      categoryId: snacksSaladsCategory.id,
    },
  });
  const whopper = await prisma.menuItem.create({
    data: {
      name: 'Воппер',
      description: 'Говяжья котлета на булочке с овощами и фирменным соусом.',
      image: '/images/categories/Burgers.png',
      categoryId: burgerKingMenuCategory.id,
    },
  });
  const whopperVariant = await prisma.menuItemVariant.create({
    data: { name: 'Стандарт', price: 429, menuItemId: whopper.id },
  });
  const burgerKingFries = await prisma.menuItem.create({
    data: {
      name: 'Картофель фри',
      description: 'Картофельные палочки, обжаренные до золотистой корочки.',
      image: '/images/menu/burger-king/sides/king_fries.png',
      categoryId: burgerKingSidesCategory.id,
    },
  });
  const burgerKingFriesVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Средняя порция',
      price: 149,
      menuItemId: burgerKingFries.id,
    },
  });

  const rosticsMenu = await prisma.menu.create({
    data: { name: 'Основное меню', restaurantId: rostics.id },
  });
  const rosticsMenuCategory = await prisma.menuCategory.create({
    data: {
      name: 'Бургеры',
      position: 1,
      menuId: rosticsMenu.id,
      image: '/images/categories/Burgers.png',
      categoryId: burgersCategory.id,
    },
  });
  const rosticsSidesCategory = await prisma.menuCategory.create({
    data: {
      name: 'Гарниры и закуски',
      position: 4,
      menuId: rosticsMenu.id,
      image: '/images/categories/Salads.png',
      categoryId: snacksSaladsCategory.id,
    },
  });
  const rosticsBurger = await prisma.menuItem.create({
    data: {
      name: 'Шефбургер',
      description: 'Куриная котлета в хрустящей панировке с овощами и соусом.',
      image: '/images/categories/Burgers.png',
      categoryId: rosticsMenuCategory.id,
    },
  });
  const rosticsBurgerVariant = await prisma.menuItemVariant.create({
    data: { name: 'Стандарт', price: 319, menuItemId: rosticsBurger.id },
  });
  const rosticsFries = await prisma.menuItem.create({
    data: {
      name: 'Картофель фри',
      description: 'Картофель фри с хрустящей корочкой.',
      image: '/images/categories/Hashbrown.png',
      categoryId: rosticsSidesCategory.id,
    },
  });
  const rosticsFriesVariant = await prisma.menuItemVariant.create({
    data: { name: 'Средняя порция', price: 119, menuItemId: rosticsFries.id },
  });

  /* Хинкали меню */
  const hinkaliMainMenu = await prisma.menu.create({
    data: {
      name: 'Основное меню',
      restaurantId: hinkaliPoint.id,
    },
  });
  // Основное меню
  const hinkaliCategory = await prisma.menuCategory.create({
    data: {
      name: 'Хинкали',
      position: 1,
      menuId: hinkaliMainMenu.id,
      image: '/images/categories/HotEat.png',
      categoryId: hinkaliCategoryGlobal.id,
    },
  });

  const hinkaliBeef = await prisma.menuItem.create({
    data: {
      name: 'Хинкали с говядиной',
      description: 'Сочные хинкали с мясом',
      image: 'url',
      categoryId: hinkaliCategory.id,
    },
  });
  const khinkaliVariant = await prisma.menuItemVariant.create({
    data: {
      name: '5 шт',
      price: 280,
      menuItemId: hinkaliBeef.id,
    },
  });
  /* 🔥 Modifier: добавить порцию */
  const hinkaliGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Дополнительно',
      variantId: khinkaliVariant.id,
      minSelect: 0,
      maxSelect: 2,
    },
  });
  await prisma.modifier.createMany({
    data: [
      { name: '+2 хинкали', price: 100, groupId: hinkaliGroup.id },
      {
        name: '+5 хинкали',
        price: 220,
        groupId: hinkaliGroup.id,
      },
    ],
  });

  /* Додо пицца меню */

  const dodoMainMenu = await prisma.menu.create({
    data: {
      name: 'Основное меню',
      restaurantId: dodoPizza.id,
    },
  });
  // Основное меню - категории
  const pizzaCategory = await prisma.menuCategory.create({
    data: {
      name: 'Пиццы',
      position: 1,
      menuId: dodoMainMenu.id,
      image: '/images/categories/Pizza.png',
      categoryId: pizzaCategoryGlobal.id,
    },
  });

  const pepperoni = await prisma.menuItem.create({
    data: {
      name: 'Пепперони',
      description: 'Колбаса, сыр, томатный соус',
      image: '/images/menu/dodo-pizza/pizzas/01_pepperoni.jpg',
      categoryId: pizzaCategory.id,
    },
  });

  const pepperoniVariants = await Promise.all([
    prisma.menuItemVariant.create({
      data: { name: '25 см', price: 450, menuItemId: pepperoni.id },
    }),
    prisma.menuItemVariant.create({
      data: { name: '30 см', price: 550, menuItemId: pepperoni.id },
    }),
    prisma.menuItemVariant.create({
      data: { name: '40 см', price: 850, menuItemId: pepperoni.id },
    }),
  ]);
  const pepperoniVariant = pepperoniVariants[1];

  /* 🔥 Modifier: добавить ингредиенты */

  const toppingsGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Добавки',
      variantId: pepperoniVariant.id,
      minSelect: 0,
      maxSelect: 5,
    },
  });

  await prisma.modifier.createMany({
    data: [
      { name: 'Доп. сыр', price: 70, groupId: toppingsGroup.id },
      { name: 'Пепперони', price: 80, groupId: toppingsGroup.id },
      { name: 'Грибы', price: 50, groupId: toppingsGroup.id },
    ],
  });
  // Завтрак меню
  const dodoBreakfastMenu = await prisma.menu.create({
    data: {
      name: 'Завтрак меню',
      restaurantId: dodoPizza.id,
    },
  });
  const hashbrownCategory = await prisma.menuCategory.create({
    data: {
      name: 'Хашбрауны',
      position: 1,
      menuId: dodoBreakfastMenu.id,
      image: '/images/categories/Hashbrown.png',
      categoryId: hashbrownCategoryGlobal.id,
    },
  });

  const hashbrown = await prisma.menuItem.create({
    data: {
      name: 'Хашбрауны',
      description: 'Хрустящие картофельные оладьи',
      image: '/images/menu/dodo-pizza/breakfast/hashbrowns.jpg',
      categoryId: hashbrownCategory.id,
    },
  });

  const hashbrownVariant = await prisma.menuItemVariant.create({
    data: {
      name: '2 шт',
      price: 120,
      menuItemId: hashbrown.id,
    },
  });

  // 🔥 modifiers
  const sauceHashBrownGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Соусы',
      variantId: hashbrownVariant.id,
      minSelect: 0,
      maxSelect: 2,
    },
  });

  await prisma.modifier.createMany({
    data: [
      { name: 'Кетчуп', price: 0, groupId: sauceHashBrownGroup.id },
      { name: 'Сырный соус', price: 30, groupId: sauceHashBrownGroup.id },
    ],
  });

  /* Омлеты */

  const omeletteCategory = await prisma.menuCategory.create({
    data: {
      name: 'Омлеты',
      position: 2,
      menuId: dodoBreakfastMenu.id,
      image: '/images/categories/Omlette.png',
      categoryId: omletteCategory.id,
    },
  });

  const omelette = await prisma.menuItem.create({
    data: {
      name: 'Омлет с сыром',
      description: 'Нежный омлет с расплавленным сыром',
      image: '/images/menu/dodo-pizza/breakfast/omelet-cheese.jpg',
      categoryId: omeletteCategory.id,
    },
  });

  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 190,
      menuItemId: omelette.id,
    },
  });

  /* Сырники */

  const syrnikiCategory = await prisma.menuCategory.create({
    data: {
      name: 'Сырники',
      position: 3,
      menuId: dodoBreakfastMenu.id,
      image: '/images/categories/Syrniki.png',
      categoryId: syrnikiCategoryGlobal.id,
    },
  });

  const syrniki = await prisma.menuItem.create({
    data: {
      name: 'Сырники',
      description: 'Классические сырники',
      image: '/images/menu/dodo-pizza/breakfast/syrniki.jpg',
      categoryId: syrnikiCategory.id,
    },
  });

  const syrnikiVariant = await prisma.menuItemVariant.create({
    data: {
      name: '3 шт',
      price: 210,
      menuItemId: syrniki.id,
    },
  });

  // 🔥 modifiers
  const toppingGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Топпинги',
      variantId: syrnikiVariant.id,
      minSelect: 0,
      maxSelect: 2,
    },
  });

  await prisma.modifier.createMany({
    data: [
      { name: 'Сгущенка', price: 30, groupId: toppingGroup.id },
      { name: 'Мёд', price: 40, groupId: toppingGroup.id },
      { name: 'Джем', price: 35, groupId: toppingGroup.id },
    ],
  });

  /* Напитки */

  const drinksBreakfastDodoCategory = await prisma.menuCategory.create({
    data: {
      name: 'Напитки',
      position: 4,
      menuId: dodoBreakfastMenu.id,
      image: '/images/categories/Drinks.png',
      categoryId: drinksCategory.id,
    },
  });

  const cappuccino = await prisma.menuItem.create({
    data: {
      name: 'Капучино',
      description: 'Кофе с молочной пеной',
      image: '/images/menu/dodo-pizza/drinks/cappuccino.jpg',
      categoryId: drinksBreakfastDodoCategory.id,
    },
  });

  await prisma.menuItemVariant.createMany({
    data: [
      { name: 'Маленький', price: 120, menuItemId: cappuccino.id },
      { name: 'Средний', price: 150, menuItemId: cappuccino.id },
    ],
  });

  /* Десерты */

  const dessertCategory = await prisma.menuCategory.create({
    data: {
      name: 'Десерты',
      position: 5,
      menuId: dodoBreakfastMenu.id,
      image: '/images/categories/Deserts.png',
      categoryId: dessertsCategory.id,
    },
  });

  const croissant = await prisma.menuItem.create({
    data: {
      name: 'Круассан',
      description: 'Свежий круассан',
      image: '/images/menu/dodo-pizza/desserts/croissant.jpg',
      categoryId: dessertCategory.id,
    },
  });

  await prisma.menuItemVariant.create({
    data: {
      name: 'Стандарт',
      price: 130,
      menuItemId: croissant.id,
    },
  });

  const colaCherryVariant = await prisma.menuItemVariant.findFirst({
    where: { menuItemId: colaCherry.id },
    orderBy: { price: 'asc' },
  });
  const frenchFriesVariant = await prisma.menuItemVariant.findFirst({
    where: { menuItemId: frenchFries.id },
    orderBy: { price: 'asc' },
  });

  if (!colaCherryVariant || !frenchFriesVariant) {
    throw new Error('Не удалось подобрать варианты блюд для акции');
  }

  const promotionStartsAt = new Date();
  const promotionEndsAt = new Date(
    promotionStartsAt.getTime() + 4 * 24 * 60 * 60 * 1000,
  );

  await prisma.promotion.create({
    data: {
      name: 'Скидки до 50%',
      startsAt: promotionStartsAt,
      endsAt: promotionEndsAt,
      autoRenew: true,
      items: {
        create: [
          {
            variantId: philadelphiaVariant.id,
            discountPercent: 25,
            position: 0,
          },
          {
            variantId: bigHitVariant.id,
            discountPercent: 30,
            position: 1,
          },
          {
            variantId: pepperoniVariant.id,
            discountPercent: 20,
            position: 2,
          },
          {
            variantId: frenchFriesVariant.id,
            discountPercent: 15,
            position: 3,
          },
          {
            variantId: strawberryCreamPieVariant.id,
            discountPercent: 50,
            position: 4,
          },
          {
            variantId: colaCherryVariant.id,
            discountPercent: 20,
            position: 5,
          },
          {
            variantId: caesarSaladVariant.id,
            discountPercent: 25,
            position: 6,
          },
        ],
      },
    },
  });

  await prisma.orderCollection.createMany({
    data: [
      {
        slug: 'dinner-for-two',
        title: 'Ужин на двоих',
        description:
          'Наборы роллов для спокойного вечера вдвоём — выберите ресторан и цену.',
        budget: 1500,
        icon: 'people',
        coverImage: '/images/categories/Rolls.jpg',
        proteinPer100g: 9.2,
        fatPer100g: 8.7,
        carbsPer100g: 24.5,
        caloriesPer100g: 213,
        proteinPerServing: 23,
        fatPerServing: 21.8,
        carbsPerServing: 61.3,
        caloriesPerServing: 533,
        position: 0,
        restaurantId: tanuki.id,
      },
      {
        slug: 'party-evening',
        title: 'Вечеринка',
        description:
          'Выберите набор с бургерами и картофелем фри из нескольких заведений.',
        budget: 5000,
        icon: 'party',
        coverImage: '/images/categories/Burgers.png',
        proteinPer100g: 11.1,
        fatPer100g: 12.7,
        carbsPer100g: 23.4,
        caloriesPer100g: 252,
        proteinPerServing: 27.8,
        fatPerServing: 31.8,
        carbsPerServing: 58.5,
        caloriesPerServing: 631,
        position: 1,
        restaurantId: vkusnoITochka.id,
      },
      {
        slug: 'breakfast-for-week',
        title: 'Завтрак на неделю',
        description:
          'Сытные завтраки из меню Додо Пицца — набор на семь порций.',
        budget: 3000,
        icon: 'breakfast',
        coverImage: '/images/categories/Syrniki.png',
        proteinPer100g: 10.3,
        fatPer100g: 8.9,
        carbsPer100g: 26.5,
        caloriesPer100g: 227,
        proteinPerServing: 20.6,
        fatPerServing: 17.8,
        carbsPerServing: 53,
        caloriesPerServing: 454,
        position: 2,
        restaurantId: dodoPizza.id,
      },
      {
        slug: 'after-workout',
        title: 'После тренировки',
        description: 'Бургер, салат и напиток из одного ресторана.',
        budget: 1000,
        icon: 'fitness',
        coverImage: '/images/home/caesar-salad.webp',
        proteinPer100g: 11.8,
        fatPer100g: 10.5,
        carbsPer100g: 19.2,
        caloriesPer100g: 219,
        proteinPerServing: 29.5,
        fatPerServing: 26.3,
        carbsPerServing: 48,
        caloriesPerServing: 546,
        position: 3,
        restaurantId: vkusnoITochka.id,
      },
      {
        slug: 'office-lunch',
        title: 'Для офиса',
        description: 'Три пиццы из Додо Пицца — можно разделить с коллегами.',
        budget: 2000,
        icon: 'office',
        coverImage: '/images/categories/Pizza.png',
        proteinPer100g: 10.7,
        fatPer100g: 9.8,
        carbsPer100g: 27.6,
        caloriesPer100g: 241,
        proteinPerServing: 26.8,
        fatPerServing: 24.5,
        carbsPerServing: 69,
        caloriesPerServing: 603,
        position: 4,
        restaurantId: dodoPizza.id,
      },
    ],
  });

  const seededCollections = await prisma.orderCollection.findMany({
    select: { id: true, slug: true },
  });
  const collectionIds = Object.fromEntries(
    seededCollections.map((collection) => [collection.slug, collection.id]),
  );

  await prisma.orderCollectionItem.createMany({
    data: [
      {
        collectionId: collectionIds['dinner-for-two'],
        variantId: philadelphiaVariant.id,
        quantity: 2,
        position: 0,
      },
      {
        collectionId: collectionIds['party-evening'],
        variantId: bigHitVariant.id,
        quantity: 4,
        position: 0,
      },
      {
        collectionId: collectionIds['party-evening'],
        variantId: frenchFriesVariant.id,
        quantity: 4,
        position: 1,
      },
      {
        collectionId: collectionIds['party-evening'],
        variantId: colaCherryVariant.id,
        quantity: 4,
        position: 2,
      },
      {
        collectionId: collectionIds['party-evening'],
        variantId: caesarSaladVariant.id,
        quantity: 2,
        position: 3,
      },
      {
        collectionId: collectionIds['party-evening'],
        variantId: strawberryCreamPieVariant.id,
        quantity: 4,
        position: 4,
      },
      {
        collectionId: collectionIds['breakfast-for-week'],
        variantId: syrnikiVariant.id,
        quantity: 7,
        position: 0,
      },
      {
        collectionId: collectionIds['breakfast-for-week'],
        variantId: hashbrownVariant.id,
        quantity: 7,
        position: 1,
      },
      {
        collectionId: collectionIds['after-workout'],
        variantId: chipotleDeluxeVariant.id,
        quantity: 2,
        position: 0,
      },
      {
        collectionId: collectionIds['after-workout'],
        variantId: caesarSaladVariant.id,
        quantity: 1,
        position: 1,
      },
      {
        collectionId: collectionIds['after-workout'],
        variantId: colaCherryVariant.id,
        quantity: 1,
        position: 2,
      },
      {
        collectionId: collectionIds['office-lunch'],
        variantId: pepperoniVariant.id,
        quantity: 3,
        position: 0,
      },
    ],
  });

  await prisma.orderCollectionOffer.createMany({
    data: [
      {
        collectionId: collectionIds['dinner-for-two'],
        restaurantId: tanuki.id,
        position: 0,
      },
      {
        collectionId: collectionIds['dinner-for-two'],
        restaurantId: sushiWok.id,
        position: 1,
      },
      {
        collectionId: collectionIds['party-evening'],
        restaurantId: vkusnoITochka.id,
        position: 0,
      },
      {
        collectionId: collectionIds['party-evening'],
        restaurantId: burgerKing.id,
        position: 1,
      },
      {
        collectionId: collectionIds['party-evening'],
        restaurantId: rostics.id,
        position: 2,
      },
      {
        collectionId: collectionIds['after-workout'],
        restaurantId: vkusnoITochka.id,
        position: 0,
      },
      {
        collectionId: collectionIds['after-workout'],
        restaurantId: burgerKing.id,
        position: 1,
      },
      {
        collectionId: collectionIds['after-workout'],
        restaurantId: rostics.id,
        position: 2,
      },
    ],
  });

  const seededOffers = await prisma.orderCollectionOffer.findMany({
    select: { id: true, collectionId: true, restaurantId: true },
  });
  const offerIds = Object.fromEntries(
    seededOffers.map((offer) => [
      `${offer.collectionId}:${offer.restaurantId}`,
      offer.id,
    ]),
  );
  const offerId = (collectionSlug: string, restaurantId: string): string => {
    const id = offerIds[`${collectionIds[collectionSlug]}:${restaurantId}`];
    if (!id)
      throw new Error(`Offer not found: ${collectionSlug} / ${restaurantId}`);
    return id;
  };

  await prisma.orderCollectionOfferItem.createMany({
    data: [
      {
        offerId: offerId('dinner-for-two', tanuki.id),
        variantId: philadelphiaVariant.id,
        quantity: 2,
        position: 0,
      },
      {
        offerId: offerId('dinner-for-two', sushiWok.id),
        variantId: sushiWokPhiladelphiaVariant.id,
        quantity: 2,
        position: 0,
      },

      {
        offerId: offerId('party-evening', vkusnoITochka.id),
        variantId: bigHitVariant.id,
        quantity: 4,
        position: 0,
      },
      {
        offerId: offerId('party-evening', vkusnoITochka.id),
        variantId: frenchFriesVariant.id,
        quantity: 4,
        position: 1,
      },
      {
        offerId: offerId('party-evening', vkusnoITochka.id),
        variantId: colaCherryVariant.id,
        quantity: 4,
        position: 2,
      },
      {
        offerId: offerId('party-evening', vkusnoITochka.id),
        variantId: caesarSaladVariant.id,
        quantity: 2,
        position: 3,
      },
      {
        offerId: offerId('party-evening', vkusnoITochka.id),
        variantId: strawberryCreamPieVariant.id,
        quantity: 4,
        position: 4,
      },
      {
        offerId: offerId('party-evening', burgerKing.id),
        variantId: whopperVariant.id,
        quantity: 4,
        position: 0,
      },
      {
        offerId: offerId('party-evening', burgerKing.id),
        variantId: burgerKingFriesVariant.id,
        quantity: 4,
        position: 1,
      },
      {
        offerId: offerId('party-evening', rostics.id),
        variantId: rosticsBurgerVariant.id,
        quantity: 4,
        position: 0,
      },
      {
        offerId: offerId('party-evening', rostics.id),
        variantId: rosticsFriesVariant.id,
        quantity: 4,
        position: 1,
      },

      {
        offerId: offerId('after-workout', vkusnoITochka.id),
        variantId: chipotleDeluxeVariant.id,
        quantity: 2,
        position: 0,
      },
      {
        offerId: offerId('after-workout', vkusnoITochka.id),
        variantId: caesarSaladVariant.id,
        quantity: 1,
        position: 1,
      },
      {
        offerId: offerId('after-workout', vkusnoITochka.id),
        variantId: colaCherryVariant.id,
        quantity: 1,
        position: 2,
      },
      {
        offerId: offerId('after-workout', burgerKing.id),
        variantId: whopperVariant.id,
        quantity: 1,
        position: 0,
      },
      {
        offerId: offerId('after-workout', burgerKing.id),
        variantId: burgerKingFriesVariant.id,
        quantity: 1,
        position: 1,
      },
      {
        offerId: offerId('after-workout', rostics.id),
        variantId: rosticsBurgerVariant.id,
        quantity: 1,
        position: 0,
      },
      {
        offerId: offerId('after-workout', rostics.id),
        variantId: rosticsFriesVariant.id,
        quantity: 1,
        position: 1,
      },
    ],
  });

  // Names follow public restaurant menus; seed prices and nutrition are demo estimates that managers can edit.
  type SeedIngredient = {
    name: string;
    canRemove: boolean;
    isRequired?: boolean;
  };
  const estimateIngredientNutrition = (name: string) => {
    const value = name.toLocaleLowerCase('ru-RU');
    const grams = /тест/.test(value)
      ? 220
      : /булоч|леп[её]ш/.test(value)
        ? 55
        : /рис/.test(value)
          ? 120
          : /нори/.test(value)
            ? 3
            : /две говяж/.test(value)
              ? 180
              : /котлет|куриц|говяж|лосос|угор|кревет|краб|пепперони|ветчин|бекон/.test(value)
                ? /пепперони|ветчин|бекон/.test(value) ? 35 : 50
                : /моцарел|чеддер|пармезан|дорблю|сыр/.test(value)
                  ? /моцарел/.test(value) ? 85 : 25
          : /томатн.*соус|соус/.test(value)
                    ? 35
                    : /огур|помидор|салат|лук|перец|авокадо|кунжут|гриб|шампиньон/.test(value)
                      ? 15
                      : 25;
    const profile: [number, number, number, number] = /сыр|моцарел|чеддер|пармезан|дорблю/.test(value)
      ? [23, 29, 2, 360]
      : /соус/.test(value)
        ? [1, 20, 25, 300]
        : /тест|булоч|леп[её]ш/.test(value)
          ? [9, 4, 50, 280]
          : /рис/.test(value)
            ? [3, 0.3, 28, 130]
            : /кревет|лосос|угор|краб/.test(value)
              ? [18, 5, 2, 125]
              : /куриц|котлет|говяж|пепперони|ветчин|бекон/.test(value)
                ? [21, 13, 3, 220]
                : [1, 0.3, 5, 30];
    const [protein, fat, carbs, calories] = profile;
    const portion = (per100g: number) => Math.round((grams * per100g) / 100 * 10) / 10;
    return {
      gramsPerReferenceServing: grams,
      proteinPerReferenceServing: portion(protein),
      fatPerReferenceServing: portion(fat),
      carbsPerReferenceServing: portion(carbs),
      caloriesPerReferenceServing: portion(calories),
      nutritionIsEstimate: true,
    };
  };
  type SeedDish = {
    name: string;
    description: string;
    price: number;
    grams: number;
    nutrition: [number, number, number, number];
    image: string;
    ingredients?: SeedIngredient[];
  };
  const addIngredients = async (
    itemId: string,
    ingredients: SeedIngredient[],
  ) => {
    if (!ingredients.length) return;
    await prisma.menuItemIngredient.createMany({
      data: ingredients.map(
        ({ name, canRemove, isRequired = !canRemove }, position) => ({
          menuItemId: itemId,
          name,
          canRemove,
          isRequired,
          ...estimateIngredientNutrition(name),
          position,
        }),
      ),
    });
  };
  const fillMenuCategory = async (
    restaurantSlug: string,
    categorySlug: string,
    target: number,
    dishes: SeedDish[],
  ) => {
    const category = await prisma.menuCategory.findFirst({
      where: {
        menu: { restaurant: { slug: restaurantSlug } },
        OR: [{ category: { slug: categorySlug } }, { id: categorySlug }],
      },
      include: { items: { select: { id: true } } },
    });
    if (!category) return;
    for (const dish of dishes.slice(
      0,
      Math.max(0, target - category.items.length),
    )) {
      await prisma.menuItem.create({
        data: {
          name: dish.name,
          description: dish.description,
          image: dish.image,
          categoryId: category.id,
          ...(dish.ingredients?.length
            ? {
                ingredients: {
                  create: dish.ingredients.map(
                    (
                      { name, canRemove, isRequired = !canRemove },
                      position,
                    ) => ({
                      name,
                      canRemove,
                      isRequired,
                      ...estimateIngredientNutrition(name),
                      position,
                    }),
                  ),
                },
              }
            : {}),
          variants: {
            create: (restaurantSlug === 'dodo-pizza' && categorySlug === 'pizza'
              ? [
                  { name: '25 см', scale: (25 / 30) ** 2, priceScale: 0.72 },
                  { name: '30 см', scale: 1, priceScale: 1 },
                  { name: '40 см', scale: (40 / 30) ** 2, priceScale: 1.55 },
                ]
              : [{ name: 'Стандарт', scale: 1, priceScale: 1 }]
            ).map(({ name, scale, priceScale }) => {
              const grams = Math.round(dish.grams * scale);
              const nutrition = dish.nutrition.map(
                (value) => Math.round(value * scale * 10) / 10,
              );
              return {
                name,
                price: Math.round(dish.price * priceScale),
                servingGrams: grams,
                proteinPerServing: nutrition[0],
                fatPerServing: nutrition[1],
                carbsPerServing: nutrition[2],
                caloriesPerServing: nutrition[3],
                proteinPer100g:
                  Math.round((nutrition[0] / grams) * 100 * 10) / 10,
                fatPer100g: Math.round((nutrition[1] / grams) * 100 * 10) / 10,
                carbsPer100g:
                  Math.round((nutrition[2] / grams) * 100 * 10) / 10,
                caloriesPer100g: Math.round((nutrition[3] / grams) * 100),
                nutritionIsEstimate: true,
              };
            }),
          },
        },
      });
    }
  };
  const seedNutritionEstimate = async (
    restaurantSlug: string,
    categorySlug: string,
    grams: number,
    nutrition: [number, number, number, number],
  ) => {
    const categoryFilter = {
      menu: { restaurant: { slug: restaurantSlug } },
      OR: [{ category: { slug: categorySlug } }, { id: categorySlug }],
    };
    await prisma.menuItemVariant.updateMany({
      where: {
        menuItem: { category: categoryFilter },
        proteinPerServing: { not: null },
      },
      data: { nutritionIsEstimate: true },
    });
    const missingNutrition = await prisma.menuItemVariant.findMany({
      where: {
        menuItem: { category: categoryFilter },
        proteinPerServing: null,
      },
      select: { id: true, name: true, servingGrams: true },
    });
    for (const variant of missingNutrition) {
      const pizzaDiameter = variant.name.match(/\b(25|30|40)\s*см\b/i);
      const inferredGrams =
        variant.servingGrams ??
        (pizzaDiameter
          ? Math.round(grams * (Number(pizzaDiameter[1]) / 30) ** 2)
          : /маленьк|small/i.test(variant.name)
          ? 80
          : /средн|medium/i.test(variant.name)
            ? 110
            : /больш|large|гранд/i.test(variant.name)
              ? 180
              : grams);
      const scale = inferredGrams / grams;
      const servingNutrition = nutrition.map(
        (value) => Math.round(value * scale * 10) / 10,
      );
      await prisma.menuItemVariant.update({
        where: { id: variant.id },
        data: {
          servingGrams: inferredGrams,
          proteinPerServing: servingNutrition[0],
          fatPerServing: servingNutrition[1],
          carbsPerServing: servingNutrition[2],
          caloriesPerServing: servingNutrition[3],
          proteinPer100g: Math.round((nutrition[0] / grams) * 100 * 10) / 10,
          fatPer100g: Math.round((nutrition[1] / grams) * 100 * 10) / 10,
          carbsPer100g: Math.round((nutrition[2] / grams) * 100 * 10) / 10,
          caloriesPer100g: Math.round((nutrition[3] / grams) * 100),
          nutritionIsEstimate: true,
        },
      });
    }
  };

  await Promise.all([
    addIngredients(whopper.id, [
      { name: 'Булочка с кунжутом', canRemove: false },
      { name: 'Говяжья котлета на огне', canRemove: false },
      { name: 'Помидор', canRemove: true },
      { name: 'Салат', canRemove: true },
      { name: 'Лук', canRemove: true },
      { name: 'Маринованные огурцы', canRemove: true },
      { name: 'Соус', canRemove: true },
    ]),
    addIngredients(rosticsBurger.id, [
      { name: 'Булочка', canRemove: false },
      { name: 'Куриная котлета в панировке', canRemove: false },
      { name: 'Салат', canRemove: true },
      { name: 'Помидор', canRemove: true },
      { name: 'Соус', canRemove: true },
    ]),
    addIngredients(pepperoni.id, [
      { name: 'Тесто', canRemove: false },
      { name: 'Томатный соус', canRemove: true },
      { name: 'Моцарелла', canRemove: true },
      { name: 'Пепперони', canRemove: true },
    ]),
    addIngredients(bigSpeshial.id, [
      { name: 'Булочка с кунжутом', canRemove: false },
      { name: 'Говяжья котлета', canRemove: false },
      { name: 'Сыр Эмменталь', canRemove: true },
      { name: 'Помидор', canRemove: true },
      { name: 'Салат', canRemove: true },
      { name: 'Соус с дымком', canRemove: true },
    ]),
    addIngredients(bigHit.id, [
      { name: 'Булочка с кунжутом', canRemove: false },
      { name: 'Две говяжьи котлеты', canRemove: false },
      { name: 'Маринованные огурцы', canRemove: true },
      { name: 'Салат Айсберг', canRemove: true },
      { name: 'Сыр Чеддер', canRemove: true },
      { name: 'Соус Биг Хит', canRemove: true },
    ]),
    addIngredients(chickenBurger.id, [
      { name: 'Булочка', canRemove: false },
      { name: 'Куриная котлета', canRemove: false },
      { name: 'Салат', canRemove: true },
      { name: 'Фирменный соус', canRemove: true },
    ]),
    addIngredients(hamburger.id, [
      { name: 'Булочка', canRemove: false },
      { name: 'Говяжья котлета', canRemove: false },
      { name: 'Горчица', canRemove: true },
      { name: 'Кетчуп', canRemove: true },
      { name: 'Лук', canRemove: true },
      { name: 'Маринованный огурец', canRemove: true },
    ]),
    addIngredients(chipotleDeluxe.id, [
      { name: 'Булочка с кунжутом', canRemove: false },
      { name: 'Говяжья котлета', canRemove: false },
      { name: 'Сыр Чеддер', canRemove: true },
      { name: 'Салат', canRemove: true },
      { name: 'Помидор', canRemove: true },
      { name: 'Лук', canRemove: true },
      { name: 'Маринованные огурцы', canRemove: true },
      { name: 'Соус Чипотл', canRemove: true },
    ]),
    addIngredients(philadelphia.id, [
      { name: 'Рис', canRemove: false },
      { name: 'Нори', canRemove: false },
      { name: 'Лосось', canRemove: false },
      { name: 'Сливочный сыр', canRemove: false },
      { name: 'Огурец', canRemove: true },
    ]),
    addIngredients(california.id, [
      { name: 'Рис', canRemove: false },
      { name: 'Нори', canRemove: false },
      { name: 'Крабовая начинка', canRemove: false },
      { name: 'Авокадо', canRemove: true },
      { name: 'Огурец', canRemove: true },
    ]),
  ]);

  await fillMenuCategory('vkusno-i-tochka', 'burgers', 10, [
    {
      name: 'Гранд',
      description: 'Говяжья котлета, сыр, салат, лук и фирменный соус.',
      price: 239,
      grams: 210,
      nutrition: [22, 24, 34, 440],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Говяжья котлета', canRemove: false },
        { name: 'Сыр', canRemove: true },
        { name: 'Салат', canRemove: true },
        { name: 'Лук', canRemove: true },
        { name: 'Фирменный соус', canRemove: true },
      ],
    },
    {
      name: 'Двойной Чизбургер',
      description: 'Две говяжьи котлеты, сыр, огурец, лук и кетчуп.',
      price: 229,
      grams: 175,
      nutrition: [20, 23, 30, 405],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Две говяжьи котлеты', canRemove: false },
        { name: 'Сыр', canRemove: true },
        { name: 'Огурец', canRemove: true },
        { name: 'Лук', canRemove: true },
        { name: 'Кетчуп', canRemove: true },
      ],
    },
    {
      name: 'Чикен Премьер',
      description: 'Куриная котлета в панировке, салат, сыр и соус.',
      price: 259,
      grams: 210,
      nutrition: [18, 22, 39, 420],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Сыр', canRemove: true },
        { name: 'Салат', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
    {
      name: 'Фиш Бургер',
      description: 'Рыбная котлета в панировке, салат и соус.',
      price: 279,
      grams: 190,
      nutrition: [14, 19, 35, 360],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Рыбная котлета', canRemove: false },
        { name: 'Салат', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
    {
      name: 'Биг Чикен бургер Кунжутный',
      description: 'Куриная котлета, кунжутная булочка, салат и соус.',
      price: 345,
      grams: 321,
      nutrition: [27, 30, 44, 570],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка с кунжутом', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Салат', canRemove: true },
        { name: 'Сыр', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
  ]);
  await fillMenuCategory('vkusno-i-tochka', 'desserts', 5, [
    {
      name: 'Пирожок Лесные ягоды-кремчиз',
      description: 'Хрустящее тесто с ягодной начинкой и кремчизом.',
      price: 100,
      grams: 79,
      nutrition: [3, 11, 30, 235],
      image: '/images/home/strawberry-cream-pie.webp',
    },
    {
      name: 'Венецианские пончики',
      description: 'Небольшие пончики с сахарной посыпкой.',
      price: 172,
      grams: 80,
      nutrition: [5, 16, 39, 325],
      image: '/images/categories/Deserts.png',
    },
    {
      name: 'Айс Де Люкс Карамель',
      description: 'Мороженое с карамельным топпингом.',
      price: 179,
      grams: 180,
      nutrition: [5, 11, 34, 255],
      image: '/images/categories/Deserts.png',
    },
    {
      name: 'Маффин с шоколадом',
      description: 'Мягкий шоколадный маффин.',
      price: 129,
      grams: 100,
      nutrition: [5, 17, 48, 365],
      image: '/images/categories/Deserts.png',
    },
  ]);
  await fillMenuCategory('vkusno-i-tochka', 'snacks-salads', 6, [
    {
      name: 'Стрипсы',
      description: 'Куриное филе в хрустящей панировке.',
      price: 167,
      grams: 120,
      nutrition: [21, 12, 18, 260],
      image: '/images/categories/Salads.png',
    },
    {
      name: 'Куриные крылышки',
      description: 'Куриные крылышки с пряностями.',
      price: 192,
      grams: 150,
      nutrition: [20, 17, 8, 270],
      image: '/images/categories/Salads.png',
    },
    {
      name: 'Картофель по-деревенски',
      description: 'Картофельные дольки с золотистой корочкой.',
      price: 133,
      grams: 150,
      nutrition: [4, 14, 39, 300],
      image: '/images/home/french-fries.webp',
    },
    {
      name: 'Салат Цезарь с креветками',
      description: 'Айсберг, креветки, томаты, сыр и соус Цезарь.',
      price: 269,
      grams: 146,
      nutrition: [13, 14, 12, 230],
      image: '/images/home/caesar-salad.webp',
      ingredients: [
        { name: 'Салат Айсберг', canRemove: false },
        { name: 'Креветки', canRemove: false },
        { name: 'Томаты', canRemove: true },
        { name: 'Сыр', canRemove: true },
        { name: 'Соус Цезарь', canRemove: true },
      ],
    },
  ]);

  await fillMenuCategory('tanuki', 'rolls', 10, [
    {
      name: 'Ролл Тануки',
      description:
        'Ролл с креветкой, краб-миксом, авокадо, сливочным сыром, огурцом и фирменными соусами.',
      price: 590,
      grams: 220,
      nutrition: [16, 11, 48, 360],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Креветка', canRemove: false },
        { name: 'Краб-микс', canRemove: false },
        { name: 'Авокадо', canRemove: false },
        { name: 'Сливочный сыр', canRemove: false },
        { name: 'Огурец', canRemove: true },
        { name: 'Кунжут', canRemove: true },
      ],
    },
    {
      name: 'Ролл Аригато',
      description:
        'Ролл с креветкой, авокадо, огурцом, темпурой и фирменными соусами.',
      price: 650,
      grams: 240,
      nutrition: [17, 14, 48, 390],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Креветка', canRemove: false },
        { name: 'Темпура', canRemove: false },
        { name: 'Авокадо', canRemove: false },
        { name: 'Огурец', canRemove: true },
        { name: 'Фирменный соус', canRemove: true },
      ],
    },
    {
      name: 'Ролл Прайм',
      description: 'Фирменный ролл из меню Тануки.',
      price: 690,
      grams: 230,
      nutrition: [16, 15, 45, 380],
      image: '/images/home/philadelphia-rolls.webp',
    },
    {
      name: 'Ролл Калифорния Хот',
      description: 'Запечённый ролл в стиле Калифорния с фирменным соусом.',
      price: 520,
      grams: 220,
      nutrition: [12, 10, 50, 340],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Краб-микс', canRemove: false },
        { name: 'Огурец', canRemove: true },
        { name: 'Запечённый соус', canRemove: true },
      ],
    },
    {
      name: 'Ролл Когасэ',
      description: 'Фирменный ролл из актуального меню Тануки.',
      price: 560,
      grams: 210,
      nutrition: [18, 8, 48, 330],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Начинка ролла', canRemove: false },
      ],
    },
    {
      name: 'Ролл Даку',
      description:
        'Ролл с жареным угрём, огурцом, авокадо, сливочным сыром, тобико и соусами.',
      price: 390,
      grams: 200,
      nutrition: [7, 8, 51, 300],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Угорь', canRemove: false },
        { name: 'Сливочный сыр', canRemove: false },
        { name: 'Огурец', canRemove: true },
        { name: 'Авокадо', canRemove: true },
      ],
    },
    {
      name: 'Ролл Креветка Васаби',
      description:
        'Ролл с креветкой, авокадо, огурцом, салатом, миндалём и соусом васаби.',
      price: 620,
      grams: 240,
      nutrition: [17, 14, 46, 380],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Креветка', canRemove: false },
        { name: 'Авокадо', canRemove: false },
        { name: 'Огурец', canRemove: true },
        { name: 'Салат Айсберг', canRemove: true },
      ],
    },
    {
      name: 'Ролл Карамельный угорь',
      description:
        'Ролл с угрём, лососем, авокадо, сливочным сыром, кунжутом и соусом унаги.',
      price: 590,
      grams: 230,
      nutrition: [15, 13, 49, 370],
      image: '/images/home/philadelphia-rolls.webp',
      ingredients: [
        { name: 'Рис', canRemove: false },
        { name: 'Нори', canRemove: false },
        { name: 'Угорь', canRemove: false },
        { name: 'Лосось', canRemove: false },
        { name: 'Авокадо', canRemove: false },
        { name: 'Кунжут', canRemove: true },
        { name: 'Соус унаги', canRemove: true },
      ],
    },
    {
      name: 'Ролл с креветкой',
      description: 'Креветка, сливочный сыр, рис и нори.',
      price: 550,
      grams: 220,
      nutrition: [15, 12, 47, 350],
      image: '/images/home/philadelphia-rolls.webp',
    },
  ]);
  await fillMenuCategory('tanuki', hotTanuki.id, 5, [
    {
      name: 'Лапша с курицей',
      description: 'Яичная лапша с курицей и овощами.',
      price: 520,
      grams: 220,
      nutrition: [24, 9, 34, 310],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Рамен с курицей',
      description: 'Рамен с курицей и насыщенным бульоном.',
      price: 590,
      grams: 300,
      nutrition: [23, 15, 40, 390],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Тануки-ям с курицей',
      description: 'Острый суп с курицей и овощами.',
      price: 620,
      grams: 300,
      nutrition: [21, 14, 29, 320],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Гёдза с курицей и овощами',
      description: 'Японские пельмени с курицей и овощами.',
      price: 490,
      grams: 160,
      nutrition: [16, 12, 31, 300],
      image: '/images/categories/HotEat.png',
    },
  ]);
  await fillMenuCategory('sushi-wok', 'rolls', 6, [
    {
      name: 'Калифорния',
      description: 'Крабовая начинка, авокадо, огурец и рис.',
      price: 360,
      grams: 210,
      nutrition: [11, 9, 48, 320],
      image: '/images/home/philadelphia-rolls.webp',
    },
    {
      name: 'Канада',
      description: 'Угорь, сливочный сыр, огурец и рис.',
      price: 440,
      grams: 230,
      nutrition: [16, 14, 46, 370],
      image: '/images/home/philadelphia-rolls.webp',
    },
    {
      name: 'Ролл с огурцом',
      description: 'Рис, нори и свежий огурец.',
      price: 220,
      grams: 180,
      nutrition: [5, 2, 42, 210],
      image: '/images/home/philadelphia-rolls.webp',
    },
    {
      name: 'Запечённый ролл с крабом',
      description: 'Крабовая начинка, рис, нори и запечённый соус.',
      price: 390,
      grams: 230,
      nutrition: [12, 13, 45, 350],
      image: '/images/home/philadelphia-rolls.webp',
    },
    {
      name: 'Темпура с лососем',
      description: 'Лосось в темпуре с рисом и нори.',
      price: 430,
      grams: 230,
      nutrition: [16, 13, 44, 350],
      image: '/images/home/philadelphia-rolls.webp',
    },
  ]);
  await fillMenuCategory('dodo-pizza', 'pizza', 6, [
    {
      name: 'Четыре сыра',
      description: 'Моцарелла, чеддер, дорблю и пармезан.',
      price: 620,
      grams: 470,
      nutrition: [52, 46, 142, 1190],
      image: '/images/menu/dodo-pizza/pizzas/02_four_cheese.jpg',
      ingredients: [
        { name: 'Тесто', canRemove: false },
        { name: 'Моцарелла', canRemove: true },
        { name: 'Чеддер', canRemove: true },
        { name: 'Дорблю', canRemove: true },
        { name: 'Пармезан', canRemove: true },
      ],
    },
    {
      name: 'Маргарита',
      description: 'Моцарелла, томаты и томатный соус.',
      price: 490,
      grams: 430,
      nutrition: [40, 34, 132, 1010],
      image: '/images/menu/dodo-pizza/pizzas/03_margherita.jpg',
      ingredients: [
        { name: 'Тесто', canRemove: false },
        { name: 'Томатный соус', canRemove: true },
        { name: 'Моцарелла', canRemove: true },
        { name: 'Томаты', canRemove: true },
      ],
    },
    {
      name: 'Ветчина и грибы',
      description: 'Ветчина, шампиньоны, моцарелла и томатный соус.',
      price: 590,
      grams: 480,
      nutrition: [48, 40, 140, 1120],
      image: '/images/menu/dodo-pizza/pizzas/04_ham_and_mushrooms.jpg',
      ingredients: [
        { name: 'Тесто', canRemove: false },
        { name: 'Томатный соус', canRemove: true },
        { name: 'Моцарелла', canRemove: true },
        { name: 'Ветчина', canRemove: true },
        { name: 'Шампиньоны', canRemove: true },
      ],
    },
    {
      name: 'Мясная',
      description: 'Ветчина, пепперони, бекон и моцарелла.',
      price: 690,
      grams: 500,
      nutrition: [55, 50, 145, 1300],
      image: '/images/menu/dodo-pizza/pizzas/05_meat.jpg',
      ingredients: [
        { name: 'Тесто', canRemove: false },
        { name: 'Томатный соус', canRemove: true },
        { name: 'Моцарелла', canRemove: true },
        { name: 'Ветчина', canRemove: true },
        { name: 'Пепперони', canRemove: true },
        { name: 'Бекон', canRemove: true },
      ],
    },
    {
      name: 'Цыплёнок барбекю',
      description: 'Курица, бекон, моцарелла и соус барбекю.',
      price: 650,
      grams: 490,
      nutrition: [53, 43, 140, 1200],
      image: '/images/menu/dodo-pizza/pizzas/06_chicken_bbq.jpg',
      ingredients: [
        { name: 'Тесто', canRemove: false },
        { name: 'Моцарелла', canRemove: true },
        { name: 'Курица', canRemove: true },
        { name: 'Бекон', canRemove: true },
        { name: 'Соус барбекю', canRemove: true },
      ],
    },
  ]);
  await fillMenuCategory('burger-king', 'burgers', 6, [
    {
      name: 'Двойной Воппер',
      description: 'Две говяжьи котлеты на огне, овощи и соус.',
      price: 499,
      grams: 360,
      nutrition: [34, 38, 48, 670],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка с кунжутом', canRemove: false },
        { name: 'Две говяжьи котлеты', canRemove: false },
        { name: 'Помидор', canRemove: true },
        { name: 'Салат', canRemove: true },
        { name: 'Лук', canRemove: true },
        { name: 'Огурцы', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
    {
      name: 'Острый Воппер',
      description: 'Говяжья котлета на огне, овощи и острый соус.',
      price: 345,
      grams: 290,
      nutrition: [25, 29, 42, 540],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка с кунжутом', canRemove: false },
        { name: 'Говяжья котлета', canRemove: false },
        { name: 'Помидор', canRemove: true },
        { name: 'Салат', canRemove: true },
        { name: 'Халапеньо', canRemove: true },
        { name: 'Острый соус', canRemove: true },
      ],
    },
    {
      name: 'Чикен Воппер',
      description: 'Куриная котлета, салат, томат и соус.',
      price: 299,
      grams: 270,
      nutrition: [22, 24, 39, 470],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Помидор', canRemove: true },
        { name: 'Салат', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
    {
      name: 'Чикенбургер',
      description: 'Куриная котлета в панировке и соус.',
      price: 95,
      grams: 150,
      nutrition: [12, 14, 27, 285],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Салат', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
  ]);
  await fillMenuCategory('rostics', 'burgers', 6, [
    {
      name: 'Маэстро Чиз Бургер',
      description: 'Куриная котлета, сыр, свежие овощи и соус.',
      price: 329,
      grams: 230,
      nutrition: [21, 23, 34, 420],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Сыр', canRemove: true },
        { name: 'Салат', canRemove: true },
        { name: 'Огурцы', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
    {
      name: 'Ростмастер Чиз',
      description: 'Курица в панировке, сыр, овощи и соус в пшеничной лепёшке.',
      price: 199,
      grams: 180,
      nutrition: [15, 17, 29, 330],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Пшеничная лепёшка', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Сыр', canRemove: true },
        { name: 'Овощи', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
    {
      name: 'Биг Маэстро',
      description:
        'Большой бургер с куриной котлетой, сыром, овощами и соусом.',
      price: 279,
      grams: 220,
      nutrition: [20, 22, 33, 410],
      image: '/images/categories/Burgers.png',
      ingredients: [
        { name: 'Булочка', canRemove: false },
        { name: 'Куриная котлета', canRemove: false },
        { name: 'Сыр', canRemove: true },
        { name: 'Огурец', canRemove: true },
        { name: 'Соус', canRemove: true },
      ],
    },
  ]);
  await fillMenuCategory('hinkali-point', 'hinkali', 6, [
    {
      name: 'Хинкали с бараниной',
      description: 'Хинкали с рубленой бараниной и зеленью.',
      price: 390,
      grams: 300,
      nutrition: [18, 16, 45, 400],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Хинкали с сыром',
      description: 'Хинкали с сырной начинкой.',
      price: 350,
      grams: 280,
      nutrition: [16, 18, 42, 390],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Хинкали с грибами',
      description: 'Хинкали с грибной начинкой.',
      price: 330,
      grams: 280,
      nutrition: [10, 12, 45, 330],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Хинкали с курицей',
      description: 'Хинкали с куриным фаршем и зеленью.',
      price: 340,
      grams: 290,
      nutrition: [17, 12, 44, 350],
      image: '/images/categories/HotEat.png',
    },
    {
      name: 'Хинкали с телятиной',
      description: 'Хинкали с телятиной и зеленью.',
      price: 410,
      grams: 300,
      nutrition: [19, 15, 45, 390],
      image: '/images/categories/HotEat.png',
    },
  ]);
  await Promise.all([
    seedNutritionEstimate('vkusno-i-tochka', 'burgers', 220, [24, 25, 38, 470]),
    seedNutritionEstimate('vkusno-i-tochka', 'desserts', 100, [5, 14, 38, 300]),
    seedNutritionEstimate(
      'vkusno-i-tochka',
      'snacks-salads',
      140,
      [10, 12, 26, 260],
    ),
    seedNutritionEstimate('tanuki', 'rolls', 225, [16, 12, 48, 365]),
    seedNutritionEstimate('tanuki', 'hot-tanuki', 300, [18, 13, 35, 330]),
    seedNutritionEstimate('sushi-wok', 'rolls', 220, [15, 11, 47, 350]),
    seedNutritionEstimate('dodo-pizza', 'pizza', 450, [48, 42, 137, 1140]),
    seedNutritionEstimate('burger-king', 'burgers', 250, [23, 26, 38, 490]),
    seedNutritionEstimate('rostics', 'burgers', 230, [20, 21, 34, 400]),
    seedNutritionEstimate('hinkali-point', 'hinkali', 300, [18, 14, 44, 370]),
  ]);

  await prisma.menuItem.updateMany({
    where: {
      category: {
        categoryId: {
          in: [
            dessertsCategory.id,
            syrnikiCategoryGlobal.id,
            maffinsCategory.id,
          ],
        },
      },
    },
    data: { tasteProfile: 'SWEET' },
  });
  await prisma.menuItem.updateMany({
    where: {
      category: {
        categoryId: {
          in: [
            burgersCategory.id,
            pizzaCategoryGlobal.id,
            rollsCategoryGlobal.id,
            snacksSaladsCategory.id,
            hinkaliCategoryGlobal.id,
            hashbrownCategoryGlobal.id,
            omletteCategory.id,
            toastsCategory.id,
          ],
        },
      },
    },
    data: { tasteProfile: 'SAVORY' },
  });
  await seedExpandedRestaurantMenus(prisma);
  /* Категории */
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
