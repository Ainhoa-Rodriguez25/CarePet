package com.tfg.carepet.service;

import com.tfg.carepet.dto.MedicationLogRequest;
import com.tfg.carepet.model.Medication;
import com.tfg.carepet.repository.MedicationLogRepository;
import com.tfg.carepet.repository.MedicationRepository;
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
class MedicationServiceTest {

    private static final Long MEDICATION_ID = 5L;
    private static final long TWICE_A_DAY_LIMIT = 2L;

    @Mock
    private MedicationRepository medicationRepository;

    @Mock
    private MedicationLogRepository medicationLogRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private MedicationService medicationService;

    @Test
    void logMedication_whenDailyLimitIsReached_throwsClearMessageAndDoesNotSaveLog() {
        Medication medication = new Medication();
        medication.setId(MEDICATION_ID);
        medication.setFrequency(Medication.Frequency.every_12h);
        when(medicationRepository.findById(MEDICATION_ID)).thenReturn(Optional.of(medication));
        when(medicationLogRepository.countByMedicationIdAndDate(eq(MEDICATION_ID), any(LocalDate.class)))
                .thenReturn(TWICE_A_DAY_LIMIT);
        MedicationLogRequest request = new MedicationLogRequest();
        request.setMedicationId(MEDICATION_ID);

        assertThatThrownBy(() -> medicationService.logMedication(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Hoy ya se han registrado todas las tomas permitidas de este medicamento (máximo: 2 al día).");

        verify(medicationLogRepository, never()).save(any());
    }
}
