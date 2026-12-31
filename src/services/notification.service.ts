import axios from "axios"

import { USE_MOCKS } from "@/lib/constants"
import {
  getNotificationTypeDefinition,
  getNotificationTypeId,
  getNotificationTypeLabel,
} from "@/lib/notification-types"
import type { NotificationSchema } from "@/schemas/notification.schema"
import { api } from "@/services/api"
import { patientService } from "@/services/patient.service"
import { unitService } from "@/services/unit.service"
import type { ApiListResponse } from "@/types/api"
import type {
  NotificationStatus,
  NotificationWithRelations,
} from "@/types/notification"

const mockNotifications: NotificationWithRelations[] = [
  {
    id: 1,
    patient_id: "00000000-0000-4000-8000-000000000001",
    patient_name: "Maria Oliveira",
    unit_id: "00000000-0000-4000-8000-000000000001",
    unit_name: "UBS Centro",
    notification_type_id: 1,
    notification_type_slug: "aids",
    notification_type: getNotificationTypeLabel("aids"),
    status: "in_review",
    notification_date: "2026-04-12",
    occurrence_date: "2026-04-10",
    notes:
      "Paciente em acompanhamento com infectologia e equipe multiprofissional.",
    form_data: {
      ...getNotificationTypeDefinition("aids").defaultValues,
      patient_name: "Maria Oliveira",
      patient_cpf: "12345678909",
      patient_birth_date: "1990-02-12",
      sex: "female",
      pregnant: "5",
      race_color: "brown",
      education_level: "high_school_complete",
      sus_card_number: "898001234567891",
      residence_state: "SP",
      residence_city: "São Paulo",
      residence_street: "Rua das Flores",
      residence_number: "123",
      residence_phone: "11999990000",
      residence_zone: "1",
      vertical_transmission: "no",
      sexual_exposure: "1",
      injecting_drug_use: "no",
      screening_test_date: "2026-04-10",
      screening_test_result: "1",
      confirmatory_test_date: "2026-04-11",
      confirmatory_test_result: "1",
      cdc_mod_cont_linf_350: "yes",
      state_treatment: "SP",
      city_treatment: "São Paulo",
      health_unit_name_treatment: "UBS Centro",
      case_evolution: "1",
      death_criteria: "no",
    },
    created_at: "2026-04-12T10:00:00.000Z",
  },
  {
    id: 2,
    patient_id: "00000000-0000-4000-8000-000000000002",
    patient_name: "João Santos",
    unit_id: "00000000-0000-4000-8000-000000000002",
    unit_name: "UPA Norte",
    notification_type_id: 2,
    notification_type_slug: "venomous_animal",
    notification_type: getNotificationTypeLabel("venomous_animal"),
    status: "in_review",
    notification_date: "2026-04-13",
    occurrence_date: "2026-04-11",
    notes:
      "Observação mantida por 24 horas devido a sintomas sistêmicos leves.",
    form_data: {
      ...getNotificationTypeDefinition("venomous_animal").defaultValues,
      patient_name: "João Santos",
      patient_birth_date: "1984-07-21",
      sex: "male",
      race_color: "white",
      education_level: "college_complete",
      sus_card_number: "898009876543212",
      residence_state: "SP",
      residence_city: "São Paulo",
      residence_street: "Avenida Norte",
      residence_number: "456",
      residence_phone: "11988880000",
      residence_zone: "1",
      dt_notification: "2026-04-13",
      uf_notification: "SP",
      city_notification: "São Paulo",
      health_unit_name: "UPA Norte",
      dt_first_symptoms: "2026-04-11",
      dt_investigation: "2026-04-13",
      occupation: "Professor",
      dt_accident: "2026-04-11",
      state_accident: "SP",
      city_accident: "São Paulo",
      local_accident: "Residência do paciente",
      zone_accident: "1",
      time_to_care_hours: 1,
      local_bite: "9",
      local_manif: "yes",
      pain_local: "yes",
      edema_local: "yes",
      ecchymosis_local: "no",
      necrosis_local: "no",
      other_local: "yes",
      sist_manif: "yes",
      neuroparalytics: "no",
      myolitic: "no",
      hemorrhagic: "no",
      kidney: "no",
      vagal: "no",
      manif_sist_other: "Náuseas e sudorese",
      coag_time: "9",
      accident_type: "scorpion",
      classif_case: "2",
      serotherapy: "yes",
      antivenom_ampoules: 2,
      local_complications: "no",
      secondary_infection: "no",
      extensive_necrosis: "no",
      compartment_syndrome: "no",
      functional_deficit: "no",
      amputation: "no",
      systemic_complications: "no",
      kidney_failure: "no",
      respiratory_failure: "no",
      septicemia: "no",
      shock: "no",
      work_accident: "no",
      case_evolution: "1",
      complementar_info:
        "Picada no pé direito, com dor intensa, edema discreto e parestesia local. Alta após observação e orientações de retorno.",
    },
    created_at: "2026-04-13T13:20:00.000Z",
  },
  {
    id: 3,
    patient_id: "00000000-0000-4000-8000-000000000003",
    patient_name: "Ana Souza",
    unit_id: "00000000-0000-4000-8000-000000000001",
    unit_name: "UBS Centro",
    notification_type_id: 2,
    notification_type_slug: "venomous_animal",
    notification_type: getNotificationTypeLabel("venomous_animal"),
    status: "resolved",
    notification_date: "2026-04-14",
    occurrence_date: "2026-04-14",
    notes: "Caso encerrado sem sequelas.",
    form_data: {
      ...getNotificationTypeDefinition("venomous_animal").defaultValues,
      patient_name: "Ana Souza",
      patient_birth_date: "1978-11-03",
      sex: "female",
      pregnant: "5",
      race_color: "black",
      education_level: "elementary_complete",
      sus_card_number: "898004567891238",
      residence_state: "SP",
      residence_city: "São Paulo",
      residence_street: "Estrada Rural, km 7",
      residence_phone: "11977770000",
      residence_zone: "2",
      dt_notification: "2026-04-14",
      uf_notification: "SP",
      city_notification: "São Paulo",
      health_unit_name: "UBS Centro",
      dt_first_symptoms: "2026-04-14",
      dt_investigation: "2026-04-14",
      occupation: "Agricultora",
      dt_accident: "2026-04-14",
      state_accident: "SP",
      city_accident: "São Paulo",
      local_accident: "Área rural",
      zone_accident: "2",
      time_to_care_hours: 3,
      local_bite: "8",
      local_manif: "yes",
      pain_local: "yes",
      edema_local: "yes",
      ecchymosis_local: "yes",
      necrosis_local: "yes",
      other_local: "no",
      sist_manif: "no",
      neuroparalytics: "no",
      myolitic: "no",
      hemorrhagic: "no",
      kidney: "no",
      vagal: "no",
      coag_time: "1",
      accident_type: "snake",
      snake_type: "1",
      classif_case: "3",
      serotherapy: "yes",
      antivenom_ampoules: 8,
      local_complications: "yes",
      secondary_infection: "no",
      extensive_necrosis: "no",
      compartment_syndrome: "no",
      functional_deficit: "no",
      amputation: "no",
      systemic_complications: "no",
      kidney_failure: "no",
      respiratory_failure: "no",
      septicemia: "no",
      shock: "no",
      work_accident: "unknown",
      case_evolution: "1",
      end_date: "2026-05-12",
      complementar_info:
        "Picada na perna esquerda, com edema progressivo. Necrose superficial controlada. Evoluiu com melhora clínica e sem necessidade de amputação.",
    },
    created_at: "2026-04-14T09:35:00.000Z",
  },
]

export const notificationService = {
  async list() {
    if (USE_MOCKS) {
      return {
        data: mockNotifications,
        meta: {
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: mockNotifications.length,
        },
      } satisfies ApiListResponse<NotificationWithRelations>
    }

    const response =
      await api.get<ApiListResponse<NotificationWithRelations>>(
        "/notifications"
      )
    return response.data
  },

  /** Devolve `null` se a notificação não existe. */
  async get(id: number): Promise<NotificationWithRelations | null> {
    if (USE_MOCKS) {
      return (
        mockNotifications.find((notification) => notification.id === id) ?? null
      )
    }

    try {
      const response = await api.get<NotificationWithRelations>(
        `/notifications/${id}`
      )
      return response.data
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null
      }

      throw error
    }
  },

  async create(payload: NotificationSchema) {
    const notificationTypeId = getNotificationTypeId(
      payload.notification_type_slug
    )

    if (USE_MOCKS) {
      const { data: units } = await unitService.list()
      const unit = units.find((item) => item.id === payload.unit_id)
      const patient = await patientService.get(payload.patient_id)

      const createdNotification = {
        ...payload,
        notification_type_id: notificationTypeId,
        id: mockNotifications.length + 1,
        patient_name: patient?.name ?? `Paciente #${payload.patient_id}`,
        unit_name: unit?.name ?? `Unidade #${payload.unit_id}`,
        notification_type: getNotificationTypeLabel(payload.notification_type_slug),
        created_at: new Date().toISOString(),
      } satisfies NotificationWithRelations

      mockNotifications.unshift(createdNotification)

      return createdNotification
    }

    const response = await api.post<NotificationWithRelations>(
      "/notifications",
      {
        ...payload,
        notification_type_id: notificationTypeId,
      }
    )
    return response.data
  },

  async updateStatus(id: number, status: NotificationStatus) {
    if (USE_MOCKS) {
      const currentIndex = mockNotifications.findIndex(
        (notification) => notification.id === id
      )

      if (currentIndex === -1) {
        return undefined
      }

      mockNotifications[currentIndex] = {
        ...mockNotifications[currentIndex],
        status,
      }

      return mockNotifications[currentIndex]
    }

    const response = await api.patch<NotificationWithRelations>(
      `/notifications/${id}/status`,
      { status }
    )
    return response.data
  },
}
