import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ingeniero } from './ingeniero';

describe('Ingeniero', () => {
  let component: Ingeniero;
  let fixture: ComponentFixture<Ingeniero>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ingeniero],
    }).compileComponents();

    fixture = TestBed.createComponent(Ingeniero);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
