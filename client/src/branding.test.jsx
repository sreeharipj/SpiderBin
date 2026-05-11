import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Header from '../components/Header';
import React from 'react';

describe('Frontend Branding', () => {
  it('renders the correct branding name', () => {
    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );
    expect(screen.getByText(/SpiderBin/i)).toBeDefined();
    expect(screen.getByText(/Enterprise v2.4.1/i)).toBeDefined();
  });
});
