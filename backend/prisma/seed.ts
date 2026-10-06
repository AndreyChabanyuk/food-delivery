import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.$transaction([
    prisma.orderItemModifier.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),

    prisma.modifier.deleteMany(),
    prisma.modifierGroup.deleteMany(),
    prisma.menuItemVariant.deleteMany(),
    prisma.menuItem.deleteMany(),
    prisma.menuCategory.deleteMany(),
    prisma.menu.deleteMany(),
    prisma.restaurantHours.deleteMany(),
    prisma.restaurant.deleteMany(),
    prisma.cuisine.deleteMany(),
    prisma.category.deleteMany(),
  ]);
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
    },
  });
  const drinksCategory = await prisma.category.create({
    data: {
      name: 'Напитки',
      slug: 'drinks',
    },
  });
  const dessertsCategory = await prisma.category.create({
    data: {
      name: 'Десерты',
      slug: 'desserts',
    },
  });
  const pizzaCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Пиццы',
      slug: 'pizza',
    },
  });
  const rollsCategoryGlobal = await prisma.category.create({
    data: {
      name: 'Роллы',
      slug: 'rolls',
    },
  });
  const snacksSaladsCategory = await prisma.category.create({
    data: {
      name: 'Картофель, снэки и салаты',
      slug: 'snacks-salads',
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

  const mcdonalds = await prisma.restaurant.create({
    data: {
      name: 'McDonalds',
      slug: 'mcdonalds',
      image: '/images/restaurants/VkusnoITochka.png',
      cuisines: {
        connect: [{ id: americanCuisine.id }],
      },
    },
  });
  const dodoPizza = await prisma.restaurant.create({
    data: {
      name: 'Dodo Pizza',
      slug: 'dodo-pizza',
      image: '/images/restaurants/DodoPizza.png',
      cuisines: {
        connect: [{ id: italianCuisine.id }],
      },
    },
  });
  const tanuki = await prisma.restaurant.create({
    data: {
      name: 'Тануки',
      slug: 'tanuki',
      image: '/images/restaurants/Tanuki.png',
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
      cuisines: {
        connect: [{ id: georgianCuisine.id }],
      },
    },
  });
  /* Время работы */

  await prisma.restaurantHours.createMany({
    data: [
      {
        restaurantId: mcdonalds.id,
        dayOfWeek: 1,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: mcdonalds.id,
        dayOfWeek: 2,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: mcdonalds.id,
        dayOfWeek: 3,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: mcdonalds.id,
        dayOfWeek: 4,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: mcdonalds.id,
        dayOfWeek: 5,
        openTime: '09:00',
        closeTime: '00:00',
      },
      {
        restaurantId: mcdonalds.id,
        dayOfWeek: 6,
        openTime: '10:00',
        closeTime: '02:00',
      },
      {
        restaurantId: mcdonalds.id,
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

  /* Меню McDonalds */

  // Основное меню
  const mcMainMenu = await prisma.menu.create({
    data: {
      name: 'Основное меню',
      restaurantId: mcdonalds.id,
    },
  });

  const newItemsMcDonalds = await prisma.menuCategory.create({
    data: {
      name: 'Новинки',
      position: 1,
      menuId: mcMainMenu.id,
    },
  });
  const colaCherry = await prisma.menuItem.create({
    data: {
      name: 'Кола со вкусом вишни',
      description:
        'Прохладительный газированный напиток на основе Колы с добавлением сиропа со вкусом вишни.',
      image: 'url',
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
      position: 2,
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
      image: 'url',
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
  const removeGroup = await prisma.modifierGroup.create({
    data: {
      name: 'Убрать ингредиенты',
      variantId: chipotleDeluxeVariant.id,
      minSelect: 0,
      maxSelect: 10,
    },
  });
  await prisma.modifier.createMany({
    data: [
      { name: 'Без сыра', price: 0, groupId: removeGroup.id },
      { name: 'Без соуса', price: 0, groupId: removeGroup.id },
      { name: 'Без лука', price: 0, groupId: removeGroup.id },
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
      image: 'url',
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
      image: 'url',
      categoryId: snacksMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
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
      image: 'url',
      categoryId: desertsMcDonalds.id,
    },
  });
  await prisma.menuItemVariant.create({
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
      restaurantId: mcdonalds.id,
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
      image: 'url',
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
      image: 'url',
      categoryId: pizzaCategory.id,
    },
  });

  const pepperoniVariant = await prisma.menuItemVariant.create({
    data: {
      name: 'Средняя',
      price: 550,
      menuItemId: pepperoni.id,
    },
  });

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
      image: 'url',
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
      image: 'url',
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
      image: 'url',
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
      image: 'url',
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
      image: 'url',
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
