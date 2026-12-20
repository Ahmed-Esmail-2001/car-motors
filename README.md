# Car Motors

A car showroom web app built with Angular 20 and Bootstrap.

**Live demo:** _coming soon_

![App screenshot](docs/screenshot.png)

## Features

- Browse cars in a car card list
- Login and register
- Roles for users (for example, customer)
- Protected requests with an auth interceptor
- Unit tests for the fake backend

## Important Note

This project has **no real backend**. A fake backend interceptor (`fake-backend.interceptor.ts`) handles the API requests inside the browser. All data and login tokens are mock data made for demo and learning.

## Tech Stack

- Angular 20 (standalone components, HTTP interceptors)
- TypeScript
- Bootstrap 5
- Font Awesome
- RxJS
- Jasmine and Karma for tests

## Getting Started

### Requirements

- Node.js 20 or newer
- npm

### Run the project

```bash
git clone https://github.com/Ahmed-Esmail-2001/car-motors.git
cd car-motors
npm install
ng serve
```

Open `http://localhost:4200/` in your browser.

## Author

**Ahmed Esmail**, Software Engineer
[LinkedIn](https://www.linkedin.com/in/ahmed-mohamed-esmail2001) | [GitHub](https://github.com/Ahmed-Esmail-2001)