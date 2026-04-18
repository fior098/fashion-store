import { Controller, Get, Query, Render } from '@nestjs/common';

@Controller()
export class AppController {
  private resolveUser(token?: string) {
    if (token === 'secret123') {
      return { name: 'Иван Петров', email: 'ivan@example.com' };
    }
    return null;
  }

  @Get()
  @Render('index')
  getIndex(@Query('token') token?: string) {
    return {
      title: 'Главная',
      activePage: 'index',
      user: this.resolveUser(token),
      token: token || '',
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
  @Render('about')
  getAbout(@Query('token') token?: string) {
    return {
      title: 'О нас',
      activePage: 'about',
      user: this.resolveUser(token),
      token: token || '',
    };
  }

  @Get('blog')
  @Render('blog')
  getBlog(@Query('token') token?: string) {
    return {
      title: 'Блог',
      activePage: 'blog',
      user: this.resolveUser(token),
      token: token || '',
    };
  }

  @Get('contacts')
  @Render('contacts')
  getContacts(@Query('token') token?: string) {
    return {
      title: 'Контакты',
      activePage: 'contacts',
      user: this.resolveUser(token),
      token: token || '',
    };
  }
}