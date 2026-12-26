import { z } from "zod";

import {
    defineNotificationType,
    educationLevelOptions,
    raceColorOptions,
    sexOptions,
    timeUnitOptions,
    yesNoUnknownOptions,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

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
// 3. DADOS COMPLEMENTARES DO CASO
// -----------------------------------------------------------------------------
const complementarySection = {
    id: "complementary",
    title: "Dados Complementares do Caso",
    description: "Diagnóstico, tipo de entrada, populações especiais e forma clínica.",
    columns: 3,
    fields: [
        { name: "dt_diagnosis", label: "Data do Diagnóstico", kind: "date", schema: z.string().min(1, "Data do diagnóstico é obrigatória"), defaultValue: "" },
        { name: "medical_record_number", label: "Nº do Prontuário", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "entry_type",
            label: "Tipo de Entrada",
            kind: "select",
            schema: z.string().min(1, "Tipo de entrada obrigatório"),
            defaultValue: "",
            options: [
                { label: "1 - Caso Novo", value: "1" },
                { label: "2 - Recidiva", value: "2" },
                { label: "3 - Reingresso Após Abandono", value: "3" },
                { label: "4 - Não Sabe", value: "4" },
                { label: "5 - Transferência", value: "5" },
                { label: "6 - Pós-óbito", value: "6" },
            ],
        },

        // Populações Especiais
        { name: "population_deprived_of_liberty", label: "População Especial: População Privada de Liberdade", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "population_homeless", label: "População Especial: População em Situação de Rua", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "population_health_professional", label: "População Especial: Profissional de Saúde", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "population_immigrant", label: "População Especial: Imigrante", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "income_transfer_beneficiary", label: "Beneficiário de programa de transferência de renda do governo", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },

        // Forma Clínica
        {
            name: "clinical_form",
            label: "Forma",
            kind: "select",
            schema: z.string().min(1, "Forma obrigatória"),
            defaultValue: "",
            options: [
                { label: "1 - Pulmonar", value: "1" },
                { label: "2 - Extrapulmonar", value: "2" },
                { label: "3 - Pulmonar + Extrapulmonar", value: "3" },
            ],
        },
        {
            name: "extrapulmonary_form",
            label: "Se Extrapulmonar",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Pleural", value: "1" },
                { label: "2 - Gang. Perif.", value: "2" },
                { label: "3 - Geniturinária", value: "3" },
                { label: "4 - Óssea", value: "4" },
                { label: "5 - Ocular", value: "5" },
                { label: "6 - Miliar", value: "6" },
                { label: "7 - Meningoencefálico", value: "7" },
                { label: "8 - Cutânea", value: "8" },
                { label: "9 - Laríngea", value: "9" },
                { label: "10 - Outra", value: "10" },
            ],
            requiredWhen: [{ field: "clinical_form", values: ["2", "3"] }],
        },
        { name: "extrapulmonary_form_other", label: "Se outra forma extrapulmonar, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. DOENÇAS E AGRAVOS ASSOCIADOS
// -----------------------------------------------------------------------------
const associatedDiseasesSection = {
    id: "associated_diseases",
    title: "Doenças e Agravos Associados",
    description: "Doenças e agravos presentes no momento da notificação.",
    columns: 3,
    fields: [
        { name: "disease_aids", label: "Agravo Associado: Aids", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_alcoholism", label: "Agravo Associado: Alcoolismo", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_diabetes", label: "Agravo Associado: Diabetes", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_mental_illness", label: "Agravo Associado: Doença Mental", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_illicit_drugs", label: "Agravo Associado: Uso de Drogas Ilícitas", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_smoking", label: "Agravo Associado: Tabagismo", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_others", label: "Agravo Associado: Outras", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "disease_others_description", label: "Se outros agravos associados, quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. EXAMES
// -----------------------------------------------------------------------------
const examsSection = {
    id: "exams",
    title: "Exames",
    description: "Resultados dos exames para diagnóstico e uso de terapia antirretroviral.",
    columns: 3,
    fields: [
        {
            name: "sputum_smear",
            label: "Baciloscopia de Escarro (diagnóstico)",
            kind: "select",
            schema: z.string().min(1, "Baciloscopia de escarro obrigatória"),
            defaultValue: "",
            options: [
                { label: "1 - Positiva", value: "1" },
                { label: "2 - Negativa", value: "2" },
                { label: "3 - Não Realizada", value: "3" },
                { label: "4 - Não se aplica", value: "4" },
            ],
        },
        {
            name: "chest_xray",
            label: "Radiografia do Tórax",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Suspeito", value: "1" },
                { label: "2 - Normal", value: "2" },
                { label: "3 - Outra Patologia", value: "3" },
                { label: "4 - Não Realizado", value: "4" },
            ],
        },
        {
            name: "hiv_test",
            label: "HIV",
            kind: "select",
            schema: z.string().min(1, "Resultado de HIV obrigatório"),
            defaultValue: "",
            options: [
                { label: "1 - Positivo", value: "1" },
                { label: "2 - Negativo", value: "2" },
                { label: "3 - Em Andamento", value: "3" },
                { label: "4 - Não Realizado", value: "4" },
            ],
        },
        { name: "antiretroviral_therapy", label: "Terapia Antirretroviral Durante o Tratamento para a TB", kind: "select", schema: optionalTextSchema, defaultValue: "", options: yesNoUnknownOptions },
        {
            name: "histopathology",
            label: "Histopatologia",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Baar Positivo", value: "1" },
                { label: "2 - Sugestivo de TB", value: "2" },
                { label: "3 - Não Sugestivo de TB", value: "3" },
                { label: "4 - Em Andamento", value: "4" },
                { label: "5 - Não Realizado", value: "5" },
            ],
        },
        {
            name: "culture",
            label: "Cultura",
            kind: "select",
            schema: z.string().min(1, "Resultado da cultura obrigatório"),
            defaultValue: "",
            options: [
                { label: "1 - Positivo", value: "1" },
                { label: "2 - Negativo", value: "2" },
                { label: "3 - Em Andamento", value: "3" },
                { label: "4 - Não Realizado", value: "4" },
            ],
        },
        {
            name: "rapid_molecular_test",
            label: "Teste Molecular Rápido TB (TMR-TB)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Detectável sensível à Rifampicina", value: "1" },
                { label: "2 - Detectável Resistente à Rifampicina", value: "2" },
                { label: "3 - Não Detectável", value: "3" },
                { label: "4 - Inconclusivo", value: "4" },
                { label: "5 - Não Realizado", value: "5" },
            ],
        },
        {
            name: "sensitivity_test",
            label: "Teste de Sensibilidade",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Resistente somente à Isoniazida", value: "1" },
                { label: "2 - Resistente somente à Rifampicina", value: "2" },
                { label: "3 - Resistente à Isoniazida e Rifampicina", value: "3" },
                { label: "4 - Resistente a outras drogas de 1ª linha", value: "4" },
                { label: "5 - Sensível", value: "5" },
                { label: "6 - Em andamento", value: "6" },
                { label: "7 - Não realizado", value: "7" },
            ],
            requiredWhen: [{ field: "culture", values: ["1"] }],
        },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 6. TRATAMENTO E CONTATOS
// -----------------------------------------------------------------------------
const treatmentSection = {
    id: "treatment",
    title: "Tratamento e Contatos",
    description: "Início do tratamento atual e contatos identificados.",
    columns: 3,
    fields: [
        { name: "dt_treatment_start", label: "Data de Início do Tratamento Atual", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "identified_contacts", label: "Total de Contatos Identificados", kind: "number", schema: z.number({ error: "Número inválido" }).int("Informe um número inteiro").min(0, "Número inválido").max(99, "Máximo de 2 dígitos"), defaultValue: undefined },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    patientSection,
    residenceSection,
    complementarySection,
    associatedDiseasesSection,
    examsSection,
    treatmentSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const tuberculosisNotificationDefinition = defineNotificationType({
    id: 139,
    slug: "tuberculosis",
    label: "Tuberculose",
    description: "Ficha de notificação/investigação para Tuberculose (CID10 A16.9). Critério laboratorial: todo caso que, independentemente da forma clínica, apresenta pelo menos uma amostra positiva de baciloscopia, de cultura ou de teste rápido molecular para tuberculose. Critério clínico-epidemiológico: todo caso que não preenche o critério laboratorial, mas que recebeu o diagnóstico de tuberculose ativa, com base em dados clínico-epidemiológicos associados à avaliação de outros exames complementares (como os de imagem e histológicos).",
    sections,
});
