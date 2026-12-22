package com.tfg.carepet.service;

import com.tfg.carepet.dto.MealLogRequest;
import com.tfg.carepet.model.Meal;
import com.tfg.carepet.repository.MealLogRepository;
import com.tfg.carepet.repository.MealRepository;
import com.tfg.carepet.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MealServiceTest {

    private static final Long MEAL_ID = 8L;
    private static final int MEALS_PER_DAY = 3;

    @Mock
    private MealRepository mealRepository;

    @Mock
    private MealLogRepository mealLogRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private MealService mealService;

    @Test
    void logMeal_whenDailyLimitIsReached_throwsClearMessageAndDoesNotSaveLog() {
        Meal meal = new Meal();
        meal.setId(MEAL_ID);
        meal.setMealsPerDay(MEALS_PER_DAY);
        when(mealRepository.findById(MEAL_ID)).thenReturn(Optional.of(meal));
        when(mealLogRepository.countByMealIdAndDate(eq(MEAL_ID), any(LocalDate.class)))
                .thenReturn((long) MEALS_PER_DAY);
        MealLogRequest request = new MealLogRequest();
        request.setMealId(MEAL_ID);

        assertThatThrownBy(() -> mealService.logMeal(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Hoy ya se han registrado todas las comidas de esta rutina (máximo: 3 al día).");

        verify(mealLogRepository, never()).save(any());
    }
}
