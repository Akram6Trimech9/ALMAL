import { Routes } from '@angular/router';
import { Client } from './layouts/client/client/client';
import { authGuard } from './core/services/auth.guard';
import { AdminLayout } from './layouts/admin/admin';

export const routes: Routes = [
  {
    path: '',
    component: Client,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/homePage/homePage').then(m => m.HomePage)
      },
      {
        path: 'boutique',
        loadComponent: () =>
          import('./features/boutique/boutique').then(m => m.Boutique)
      },
      {
        path: 'aboutus',
        loadComponent: () =>
          import('./features/aboutus/aboutus').then(m => m.Aboutus)
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./features/contactUs/contactUs').then(m => m.Contact)
      },
      { path: 'commander', loadComponent: () => import('./features/checkout/checkout').then(m => m.Checkout) },

      {
        path: 'boutiqueuid/:id',
        loadComponent: () =>
          import('./features/boutiqueById/boutiqueById').then(m => m.BoutiqueComponent),
      },
      {
        path: 'product/:id',
        loadComponent: () =>
          import('./features/productDetails/productDetail').then(m => m.ProductDetails),
      },
    ]
  },

  {
    path: 'admin/malikastore/login',
    loadComponent: () =>
      import('./features/login/login').then(m => m.Login)
  },

  {
    path: 'admin/malikastore/register',
    loadComponent: () =>
      import('./features/registre/registre').then(m => m.RegisterPage)
  },

  {
    path: 'admin',
    canActivate: [authGuard],
    component: AdminLayout,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'produit',
        loadComponent: () =>
          import('./features/admin/products/products').then(m => m.AdminProducts)
      },
      {
        path: 'collection',
        loadComponent: () =>
          import('./features/admin/collection/collection').then(m => m.AdminCollections)
      }, {
        path: 'orders',
        loadComponent: () =>
          import('./features/admin/commandes/commandes').then(m => m.AdminOrders)
      },

    ]
  }
];