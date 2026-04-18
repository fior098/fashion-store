import { Controller, Get, Render } from '@nestjs/common';
import { Public } from './auth/decorators/public.decorator';
import { CurrentUser } from './auth/decorators/current-user.decorator';

@Controller()
export class AppController {
  @Get()
  @Public()
  @Render('index')
  getIndex(@CurrentUser() user: any) {
    return {
      title: 'Главная',
      activePage: 'index',
      user,
      newArrivals: [
        {
          image: '/images/1.jpg',
          imageUrl: '/images/1.jpg',
          alt: 'Футболка Лето',
          title: 'Футболка "Лето"',
          desc: 'Легкая хлопковая футболка для летних прогулок.',
        },
        {
          image: '/images/d3.jpg',
          imageUrl: '/images/d3.jpg',
          alt: 'Джинсы Комфорт',
          title: 'Джинсы "Комфорт"',
          desc: 'Удобные джинсы с высокой посадкой.',
        },
      ],
      reviewsList: [
        { image: '/images/o1.png', alt: 'Отзыв 1', cite: '«Благодарим за отзыв! Всегда рады помочь и обеспечить отличный сервис.»' },
        { image: '/images/o2.png', alt: 'Отзыв 2', cite: '«Благодарим за высокую оценку! Ассортимент соответствует ожиданиям.»' },
        { image: '/images/o3.png', alt: 'Отзыв 3', cite: '«Спасибо за доверие! Стараемся делать покупки удобными.»' },
        { image: '/images/o4.png', alt: 'Отзыв 4', cite: '«Спасибо за отзыв! Рады, что понравилась доставка и качество.»' },
      ],
    };
  }

  @Get('about')
  @Public()
  @Render('about')
  getAbout(@CurrentUser() user: any) {
    return {
      title: 'О нас',
      activePage: 'about',
      user,
    };
  }

  @Get('blog')
  @Public()
  @Render('blog')
  getBlog(@CurrentUser() user: any) {
    return {
      title: 'Блог',
      activePage: 'blog',
      user,
    };
  }

  @Get('contacts')
  @Public()
  @Render('contacts')
  getContacts(@CurrentUser() user: any) {
    return {
      title: 'Контакты',
      activePage: 'contacts',
      user,
    };
  }

  @Get('login')
  @Public()
  @Render('login')
  getLogin() {
    return {
      title: 'Вход',
      activePage: 'login',
    };
  }

  @Get('register')
  @Public()
  @Render('register')
  getRegister() {
    return {
      title: 'Регистрация',
      activePage: 'register',
    };
  }
}