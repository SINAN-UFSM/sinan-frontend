import { z } from "zod";

import {
    defineNotificationType,
    educationLevelOptions,
    raceColorOptions,
    sexOptions,
    timeUnitOptions,
    yesNoUnknownOptions,
    type NotificationFieldOption,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

const labExamResultOptions = [
    { label: "1 - Salmonella typhi", value: "1" },
    { label: "2 - Salmonella spp", value: "2" },
    { label: "3 - Negativo", value: "3" },
    { label: "4 - Outro agente", value: "4" },
] satisfies NotificationFieldOption[];

// -----------------------------------------------------------------------------
// 1. DADOS DO PACIENTE
// -----------------------------------------------------------------------------
const patientSection = {
    id: "patient",
    title: "Dados do Paciente",
    description: "Capture o retrato do paciente na notificação, mesmo quando ele já existe no cadastro geral.",
    columns: 3,
    fields: [
        { name: "patient_name", label: "Nome", kind: "text", schema: z.string().min(3, "Nome obrigatório"), defaultValue: "" },
        { name: "patient_cpf", label: "CPF", kind: "text", schema: z.string().min(11, "CPF obrigatório"), defaultValue: "" },
        { name: "patient_birth_date", label: "Data de nascimento", kind: "date", schema: z.string().min(1, "Data de nascimento obrigatória"), defaultValue: "" },
        { name: "patient_age_unit", label: "Idade (Unidade)", kind: "select", schema: optionalTextSchema, defaultValue: "", options: timeUnitOptions },
        { name: "patient_age_value", label: "Idade (Valor)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "sex", label: "Sexo", kind: "select", schema: z.string().min(1, "Sexo obrigatório"), defaultValue: "", options: sexOptions },
        {
            name: "pregnant",
            label: "Gestante",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "6",
            options: [
                { label: "1 - 1º Trimestre", value: "1" },
                { label: "2 - 2º Trimestre", value: "2" },
                { label: "3 - 3º Trimestre", value: "3" },
                { label: "4 - Idade gestacional ignorada", value: "4" },
                { label: "5 - Não", value: "5" },
                { label: "6 - Não se aplica", value: "6" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "race_color", label: "Raça/Cor", kind: "select", schema: z.string().min(1, "Raça/Cor obrigatória"), defaultValue: "unknown", options: raceColorOptions },
        {
            name: "education_level",
            label: "Escolaridade",
            kind: "select",
            schema: z.string().min(1, "Escolaridade obrigatória"),
            defaultValue: "unknown",
            options: [
                ...educationLevelOptions,
                { label: "Não se aplica", value: "not_applicable" }
            ],
        },
        { name: "sus_card_number", label: "Cartão SUS", kind: "text", schema: z.string().min(1, "Cartão SUS obrigatório"), defaultValue: "" },
        { name: "mother_name", label: "Nome da mãe", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 2. DADOS DE RESIDÊNCIA
// -----------------------------------------------------------------------------
const residenceSection = {
    id: "residence",
    title: "Dados de Residência",
    description: "Informações de endereço de residência do paciente.",
    columns: 3,
    fields: [
        { name: "residence_state", label: "UF", kind: "text", schema: z.string().min(2, "UF obrigatória"), defaultValue: "" },
        { name: "residence_city", label: "Município de Residência", kind: "text", schema: z.string().min(1, "Município obrigatório"), defaultValue: "" },
        { name: "residence_district", label: "Distrito", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_neighborhood", label: "Bairro", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_street", label: "Logradouro (rua, avenida,...)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_number", label: "Número", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_complement", label: "Complemento (apto., casa, ...)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_geo1", label: "Geo campo 1", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_geo2", label: "Geo campo 2", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_reference", label: "Ponto de Referência", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_cep", label: "CEP", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_phone", label: "(DDD) Telefone", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "residence_zone",
            label: "Zona",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Urbana", value: "1" },
                { label: "2 - Rural", value: "2" },
                { label: "3 - Periurbana", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "residence_country", label: "País (se residente fora do Brasil)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 3. ANTECEDENTES CLÍNICO-EPIDEMIOLÓGICOS
// -----------------------------------------------------------------------------
const clinicalEpidemiologicalSection = {
    id: "clinical_epidemiological",
    title: "Antecedentes Clínico-Epidemiológicos",
    description: "Contato com caso compatível, vínculo epidemiológico, sinais, sintomas e complicações.",
    columns: 3,
    fields: [
        { name: "dt_first_symptoms", label: "Data dos Primeiros Sintomas", kind: "date", schema: z.string().min(1, "Data dos primeiros sintomas é obrigatória"), defaultValue: "" },
        { name: "dt_investigation", label: "Data da Investigação", kind: "date", schema: z.string().min(1, "Data obrigatória"), defaultValue: "" },
        { name: "occupation", label: "Ocupação", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Contato e vínculo epidemiológico
        {
            name: "compatible_case_contact",
            label: "Contato compatível com caso de febre tifoide (até 45 dias antes dos sintomas)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Domicílio", value: "1" },
                { label: "2 - Vizinhança", value: "2" },
                { label: "3 - Trabalho", value: "3" },
                { label: "4 - Creche/Escola", value: "4" },
                { label: "5 - Posto de Saúde/Hospital", value: "5" },
                { label: "6 - Outros Estados/Municípios", value: "6" },
                { label: "7 - Outros", value: "7" },
                { label: "8 - Sem História de Contato", value: "8" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "compatible_case_contact_other", label: "Se outro contato, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "contact_name", label: "Nome do Contato", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "contact_phone", label: "(DDD) Telefone do Contato", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "suggested_link",
            label: "Sugestão de vínculo com",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Consumo de água não tratada", value: "1" },
                { label: "2 - Exposição a esgoto", value: "2" },
                { label: "3 - Alimento suspeito", value: "3" },
                { label: "4 - Deslocamento", value: "4" },
                { label: "5 - Outros", value: "5" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "suggested_link_other", label: "Se outro vínculo, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Sinais e Sintomas
        { name: "symp_asymptomatic", label: "Sintoma: Assintomático", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_fever", label: "Sintoma: Febre", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_headache", label: "Sintoma: Cefaleia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_diarrhea", label: "Sintoma: Diarreia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_constipation", label: "Sintoma: Constipação", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_asthenia", label: "Sintoma: Astenia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_cough", label: "Sintoma: Tosse", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_splenomegaly", label: "Sintoma: Esplenomegalia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_rose_spots", label: "Sintoma: Roséola tífica", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_nausea", label: "Sintoma: Náuseas", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_vomiting", label: "Sintoma: Vômitos", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_abdominal_pain", label: "Sintoma: Dor abdominal", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_pulse_temperature_dissociation", label: "Sintoma: Dissociação pulso-temperatura", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },

        // Complicações
        { name: "complication_enterorrhagia", label: "Complicação: Enterorragia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "complication_intestinal_perforation", label: "Complicação: Perfurações intestinais", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "complication_others", label: "Complicação: Outras", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "complication_others_description", label: "Se outras complicações, quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. ATENDIMENTO
// -----------------------------------------------------------------------------
const careSection = {
    id: "care",
    title: "Atendimento",
    description: "Tipo, data e local do atendimento.",
    columns: 3,
    fields: [
        {
            name: "care_type",
            label: "Tipo de Atendimento",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Hospitalar", value: "1" },
                { label: "2 - Ambulatorial", value: "2" },
                { label: "3 - Domiciliar", value: "3" },
                { label: "4 - Nenhum", value: "4" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_care", label: "Data do Atendimento", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_uf", label: "UF (Hospital)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_city", label: "Município do Hospital", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_name", label: "Nome do Hospital", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. DADOS DO LABORATÓRIO
// -----------------------------------------------------------------------------
const laboratorySection = {
    id: "laboratory",
    title: "Dados do Laboratório",
    description: "Material coletado e resultados dos exames laboratoriais.",
    columns: 3,
    fields: [
        { name: "material_blood", label: "Material Coletado: Sangue", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "material_stool", label: "Material Coletado: Fezes", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "material_urine", label: "Material Coletado: Urina", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "antibiotic_before_collection", label: "Uso de antibiótico antes da coleta do material", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },

        // Hemocultura
        { name: "dt_blood_culture_1", label: "Hemocultura: Data da 1ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "blood_culture_result_1", label: "Hemocultura: Resultado da 1ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "blood_culture_agent_1", label: "Hemocultura: Outro Agente da 1ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_blood_culture_2", label: "Hemocultura: Data da 2ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "blood_culture_result_2", label: "Hemocultura: Resultado da 2ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "blood_culture_agent_2", label: "Hemocultura: Outro Agente da 2ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_blood_culture_3", label: "Hemocultura: Data da 3ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "blood_culture_result_3", label: "Hemocultura: Resultado da 3ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "blood_culture_agent_3", label: "Hemocultura: Outro Agente da 3ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Coprocultura
        { name: "dt_stool_culture_1", label: "Coprocultura: Data da 1ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "stool_culture_result_1", label: "Coprocultura: Resultado da 1ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "stool_culture_agent_1", label: "Coprocultura: Outro Agente da 1ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_stool_culture_2", label: "Coprocultura: Data da 2ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "stool_culture_result_2", label: "Coprocultura: Resultado da 2ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "stool_culture_agent_2", label: "Coprocultura: Outro Agente da 2ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_stool_culture_3", label: "Coprocultura: Data da 3ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "stool_culture_result_3", label: "Coprocultura: Resultado da 3ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "stool_culture_agent_3", label: "Coprocultura: Outro Agente da 3ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Urocultura
        { name: "dt_urine_culture_1", label: "Urocultura: Data da 1ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "urine_culture_result_1", label: "Urocultura: Resultado da 1ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "urine_culture_agent_1", label: "Urocultura: Outro Agente da 1ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_urine_culture_2", label: "Urocultura: Data da 2ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "urine_culture_result_2", label: "Urocultura: Resultado da 2ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "urine_culture_agent_2", label: "Urocultura: Outro Agente da 2ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_urine_culture_3", label: "Urocultura: Data da 3ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "urine_culture_result_3", label: "Urocultura: Resultado da 3ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "urine_culture_agent_3", label: "Urocultura: Outro Agente da 3ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Outros exames
        { name: "dt_other_exam_1", label: "Outros exames: Data da 1ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "other_exam_result_1", label: "Outros exames: Resultado da 1ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "other_exam_agent_1", label: "Outros exames: Outro Agente da 1ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_other_exam_2", label: "Outros exames: Data da 2ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "other_exam_result_2", label: "Outros exames: Resultado da 2ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "other_exam_agent_2", label: "Outros exames: Outro Agente da 2ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_other_exam_3", label: "Outros exames: Data da 3ª Coleta", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "other_exam_result_3", label: "Outros exames: Resultado da 3ª Amostra", kind: "select", schema: optionalTextSchema, defaultValue: "", options: labExamResultOptions },
        { name: "other_exam_agent_3", label: "Outros exames: Outro Agente da 3ª Amostra", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 6. TRATAMENTO
// -----------------------------------------------------------------------------
const treatmentSection = {
    id: "treatment",
    title: "Tratamento",
    description: "Antibióticos utilizados no tratamento.",
    columns: 3,
    fields: [
        { name: "antibiotic_chloramphenicol", label: "Antibiótico: Cloranfenicol", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "antibiotic_ampicillin", label: "Antibiótico: Ampicilina", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "antibiotic_sulfamethoxazole_trimethoprim", label: "Antibiótico: Sulfametoxazol + Trimetoprima", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "antibiotic_quinolone", label: "Antibiótico: Quinolona", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "antibiotic_other", label: "Antibiótico: Outro", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "antibiotic_other_description", label: "Se outro antibiótico, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "antibiotic_duration_days", label: "Tempo de Uso (dias)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 7. CONCLUSÃO
// -----------------------------------------------------------------------------
const conclusionSection = {
    id: "conclusion",
    title: "Conclusão",
    description: "Classificação final, local provável de infecção (no período de 45 dias) e encerramento do caso.",
    columns: 3,
    fields: [
        {
            name: "final_classification",
            label: "Classificação Final",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Confirmado", value: "1" },
                { label: "2 - Descartado", value: "2" },
            ],
        },
        {
            name: "confirmation_criterion",
            label: "Critério de Confirmação/Descarte",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Laboratorial", value: "1" },
                { label: "2 - Clínico-Epidemiológico", value: "2" },
            ],
        },

        // Local Provável da Fonte de Infecção
        {
            name: "autochthonous",
            label: "O caso é autóctone do município de residência?",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Sim", value: "1" },
                { label: "2 - Não", value: "2" },
                { label: "3 - Indeterminado", value: "3" },
            ],
        },
        { name: "infection_uf", label: "UF (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_country", label: "País (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_city", label: "Município (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_district", label: "Distrito (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "infection_neighborhood", label: "Bairro (Infecção)", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        { name: "work_related", label: "Doença Relacionada ao Trabalho", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        {
            name: "case_evolution",
            label: "Evolução do Caso",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Cura", value: "1" },
                { label: "2 - Óbito por febre tifoide", value: "2" },
                { label: "3 - Óbito por outras causas", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_death", label: "Data do Óbito", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "case_evolution", values: ["2", "3"] }] },
        { name: "dt_closing", label: "Data do Encerramento", kind: "date", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 8. INFORMAÇÕES COMPLEMENTARES
// -----------------------------------------------------------------------------
const additionalInformationSection = {
    id: "additional_information",
    title: "Informações Complementares",
    description: "Deslocamentos e alimentos relacionados à provável fonte de infecção.",
    columns: 3,
    fields: [
        { name: "displacements", label: "Deslocamentos nos 45 dias anteriores ao início dos sintomas (data, UF, município, país e meio de transporte)", kind: "textarea", schema: optionalTextSchema, defaultValue: "", fullWidth: true },
        { name: "suspicious_foods", label: "Alimentos consumidos na última semana e sugestivos de contaminação (tipo de alimento e local de consumo)", kind: "textarea", schema: optionalTextSchema, defaultValue: "", fullWidth: true },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    patientSection,
    residenceSection,
    clinicalEpidemiologicalSection,
    careSection,
    laboratorySection,
    treatmentSection,
    conclusionSection,
    additionalInformationSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const typhoidFeverNotificationDefinition = defineNotificationType({
    id: 134,
    slug: "typhoid_fever",
    label: "Febre Tifoide",
    description: "Ficha de investigação para Febre Tifoide (CID10 A01.0). Caso suspeito: Pessoa com febre persistente, que pode ou não ser acompanhada de um ou mais dos seguintes sinais e sintomas: cefaleia, mal-estar, dor abdominal, anorexia, dissociação pulso-temperatura, constipação ou diarreia, tosse seca, roséolas tíficas (manchas rosadas no tronco) e esplenomegalia.",
    sections,
});
