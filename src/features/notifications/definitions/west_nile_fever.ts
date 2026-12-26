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

const serologyResultOptions = [
    { label: "1 - Reagente", value: "1" },
    { label: "2 - Não reagente", value: "2" },
    { label: "3 - Inconclusivo", value: "3" },
    { label: "4 - Não realizado", value: "4" },
] satisfies NotificationFieldOption[];

const pathologyResultOptions = [
    { label: "1 - Positivo", value: "1" },
    { label: "2 - Negativo", value: "2" },
    { label: "3 - Não realizado", value: "3" },
    { label: "9 - Ignorado", value: "9" },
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
// 3. ANTECEDENTES EPIDEMIOLÓGICOS
// -----------------------------------------------------------------------------
const epidemiologicalSection = {
    id: "epidemiological",
    title: "Antecedentes Epidemiológicos",
    description: "Viagens, vacinação, infecções prévias, transfusão e exposição a animais.",
    columns: 3,
    fields: [
        { name: "dt_investigation", label: "Data da Investigação", kind: "date", schema: z.string().min(1, "Data obrigatória"), defaultValue: "" },
        { name: "occupation", label: "Ocupação", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Viagem
        { name: "traveled_last_15_days", label: "Viajou nos últimos 15 dias?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_travel_departure", label: "Se viajou, data de ida", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_travel_return", label: "Se viajou, data de retorno", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "travel_uf", label: "UF (Viagem)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "travel_country", label: "País (Viagem)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "travel_city", label: "Município (Viagem)", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Vacinação e infecções prévias
        { name: "yellow_fever_vaccinated", label: "Vacinado contra febre amarela?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_yellow_fever_vaccine", label: "Se vacinado, data da vacina", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "previous_dengue", label: "Infecção prévia: Dengue", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_previous_dengue", label: "Data da infecção prévia por Dengue", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "previous_yellow_fever", label: "Infecção prévia: Febre Amarela", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_previous_yellow_fever", label: "Data da infecção prévia por Febre Amarela", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "previous_other_arbovirus", label: "Infecção prévia: Outra arbovirose", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "previous_other_arbovirus_description", label: "Se outra arbovirose, qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_previous_other_arbovirus", label: "Data da infecção prévia por outra arbovirose", kind: "date", schema: optionalTextSchema, defaultValue: "" },

        // Transfusão sanguínea
        { name: "transfusion_last_15_days", label: "Realizou transfusão sanguínea nos últimos 15 dias?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_transfusion", label: "Data da transfusão", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "transfusion_uf", label: "UF (Transfusão)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "transfusion_city", label: "Município do hospital onde realizou a transfusão", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "transfusion_hospital_name", label: "Nome do hospital onde realizou a transfusão", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        { name: "breastfeeding", label: "Aleitamento materno", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dead_animals_area_last_15_days", label: "Esteve em áreas onde tiveram cavalos e/ou aves mortas ou doentes nos últimos 15 dias?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. ATENDIMENTO E DADOS CLÍNICOS
// -----------------------------------------------------------------------------
const clinicalSection = {
    id: "clinical",
    title: "Atendimento e Dados Clínicos",
    description: "Informações sobre hospitalização e sinais ou sintomas apresentados.",
    columns: 3,
    fields: [
        { name: "dt_first_symptoms", label: "Data dos Primeiros Sintomas", kind: "date", schema: z.string().min(1, "Data dos primeiros sintomas é obrigatória"), defaultValue: "" },
        { name: "hospitalized", label: "Ocorreu Hospitalização?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_hospitalization", label: "Data da Internação", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_uf", label: "UF (Hospital)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_city", label: "Município do Hospital", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "hospital_name", label: "Nome do Hospital", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Sinais e Sintomas
        { name: "symp_fever", label: "Sintoma: Febre", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_prostration", label: "Sintoma: Prostração", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_seizures", label: "Sintoma: Convulsões", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_diarrhea", label: "Sintoma: Diarreia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_myalgia", label: "Sintoma: Mialgia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_ocular_pain", label: "Sintoma: Dor ocular", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_limb_tremors", label: "Sintoma: Tremores de extremidades", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_neck_stiffness", label: "Sintoma: Rigidez de nuca", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_vomiting", label: "Sintoma: Vômito", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_arthralgia", label: "Sintoma: Artralgia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_lymphadenopathy", label: "Sintoma: Linfadenopatia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_mental_confusion", label: "Sintoma: Confusão mental", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_nausea", label: "Sintoma: Náusea", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_headache", label: "Sintoma: Cefaleia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_coma", label: "Sintoma: Coma", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_abdominal_pain", label: "Sintoma: Dor abdominal", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_rash", label: "Sintoma: Exantema", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_muscle_weakness", label: "Sintoma: Fraqueza muscular", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_muscle_weakness_upper_limbs", label: "Fraqueza muscular: MMSS", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_muscle_weakness_lower_limbs", label: "Fraqueza muscular: MMII", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_paralysis", label: "Sintoma: Paralisia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_paralysis_location", label: "Se paralisia, onde?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "symp_others", label: "Sintoma: Outro(s)", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "symp_others_description", label: "Se Outro(s), quais?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. DADOS DO LABORATÓRIO
// -----------------------------------------------------------------------------
const laboratorySection = {
    id: "laboratory",
    title: "Dados do Laboratório",
    description: "Hemograma, exame do líquor, sorologias, PCR, isolamento viral e anátomo-patológico.",
    columns: 3,
    fields: [
        // Leucograma
        { name: "wbc_leukocytes", label: "Leucograma: Leucócitos (mm³)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "wbc_monocytes", label: "Leucograma: Monócitos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "wbc_neutrophils", label: "Leucograma: Neutrófilos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "wbc_eosinophils", label: "Leucograma: Eosinófilos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "wbc_lymphocytes", label: "Leucograma: Linfócitos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Hemograma
        { name: "cbc_red_cells", label: "Hemograma: Hemácias (mm³)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "cbc_hemoglobin", label: "Hemograma: Hemoglobina", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "cbc_hematocrit", label: "Hemograma: Hematócrito", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "cbc_platelets", label: "Hemograma: Plaquetas", kind: "text", schema: optionalTextSchema, defaultValue: "" },

        // Líquor
        { name: "lumbar_puncture", label: "Punção Lombar", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_lumbar_puncture", label: "Data da Punção", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "csf_appearance",
            label: "Aspecto do Líquor",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Límpido", value: "1" },
                { label: "2 - Purulento", value: "2" },
                { label: "3 - Hemorrágico", value: "3" },
                { label: "4 - Turvo", value: "4" },
                { label: "5 - Xantocrômico", value: "5" },
                { label: "6 - Outro", value: "6" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "csf_red_cells", label: "Líquor: Hemácias (mm³)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_leukocytes", label: "Líquor: Leucócitos (mm³)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_monocytes", label: "Líquor: Monócitos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_neutrophils", label: "Líquor: Neutrófilos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_eosinophils", label: "Líquor: Eosinófilos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_lymphocytes", label: "Líquor: Linfócitos (%)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_glucose", label: "Líquor: Glicose (mg)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_chloride", label: "Líquor: Cloreto (mg)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_protein", label: "Líquor: Proteínas (mg)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "csf_elisa_igm", label: "Líquor - ELISA IgM", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "csf_elisa_igg", label: "Líquor - ELISA IgG", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "csf_seroneutralization", label: "Líquor - Soroneutralização", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },

        // Soro
        { name: "dt_collection_s1", label: "Data da Coleta (S1)", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "serum_elisa_igm_s1", label: "Soro - ELISA IgM (S1)", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serum_elisa_igg_s1", label: "Soro - ELISA IgG (S1)", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serum_seroneutralization_s1", label: "Soro - Soroneutralização (S1)", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "dt_collection_s2", label: "Data da Coleta (S2)", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        { name: "serum_elisa_igm_s2", label: "Soro - ELISA IgM (S2)", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serum_elisa_igg_s2", label: "Soro - ELISA IgG (S2)", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },
        { name: "serum_seroneutralization_s2", label: "Soro - Soroneutralização (S2)", kind: "select", schema: optionalTextSchema, defaultValue: "4", options: serologyResultOptions },

        // PCR
        { name: "pcr_material_blood", label: "Material coletado (PCR): Sangue", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "pcr_material_csf", label: "Material coletado (PCR): Líquor", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "pcr_material_tissue", label: "Material coletado (PCR): Tecido", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "pcr_material_tissue_description", label: "Se tecido (PCR), qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_pcr_collection", label: "Data da Coleta (PCR)", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "pcr_result",
            label: "PCR",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "4",
            options: [
                { label: "1 - Positivo", value: "1" },
                { label: "2 - Negativo", value: "2" },
                { label: "3 - Inconclusivo", value: "3" },
                { label: "4 - Não realizado", value: "4" },
            ],
        },

        // Isolamento viral (IV)
        { name: "viral_isolation_material_blood", label: "Material coletado (IV): Sangue", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "viral_isolation_material_csf", label: "Material coletado (IV): Líquor", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "viral_isolation_material_tissue", label: "Material coletado (IV): Tecido", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "viral_isolation_material_tissue_description", label: "Se tecido (IV), qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_viral_isolation_collection", label: "Data da Coleta (IV)", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "viral_isolation_result",
            label: "Isolamento viral (IV)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "4",
            options: [
                { label: "1 - Detectado", value: "1" },
                { label: "2 - Não detectado", value: "2" },
                { label: "3 - Inconclusivo", value: "3" },
                { label: "4 - Não realizado", value: "4" },
            ],
        },

        // Anátomo-patológico (AP)
        { name: "pathology_material_brain", label: "Material coletado (AP): Cérebro", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "pathology_material_viscera", label: "Material coletado (AP): Vísceras", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "pathology_material_viscera_description", label: "Se vísceras (AP), qual?", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "histopathology_result", label: "Anátomo-patológico (AP): Histopatológico", kind: "select", schema: optionalTextSchema, defaultValue: "3", options: pathologyResultOptions },
        { name: "immunohistochemistry_result", label: "Anátomo-patológico (AP): Imuno-histoquímica", kind: "select", schema: optionalTextSchema, defaultValue: "3", options: pathologyResultOptions },
        { name: "dt_pathology_collection", label: "Data da Coleta (AP)", kind: "date", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 6. CONCLUSÃO
// -----------------------------------------------------------------------------
const conclusionSection = {
    id: "conclusion",
    title: "Conclusão",
    description: "Classificação final, local provável de infecção e encerramento do caso.",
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
                { label: "1 - Laboratório", value: "1" },
                { label: "2 - Vínculo epidemiológico", value: "2" },
                { label: "3 - Clínico", value: "3" },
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
                { label: "2 - Óbito por FNO", value: "2" },
                { label: "3 - Óbito por outras causas", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "dt_death", label: "Data do Óbito", kind: "date", schema: optionalTextSchema, defaultValue: "", requiredWhen: [{ field: "case_evolution", values: ["2", "3"] }] },
        { name: "dt_closing", label: "Data do Encerramento", kind: "date", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    patientSection,
    residenceSection,
    epidemiologicalSection,
    clinicalSection,
    laboratorySection,
    conclusionSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const westNileFeverNotificationDefinition = defineNotificationType({
    id: 132,
    slug: "west_nile_fever",
    label: "Febre do Nilo e outras arboviroses de importância em saúde pública",
    description: "Ficha de investigação para Febre do Nilo e outras arboviroses de importância em saúde pública (CID10 A92.3). Caso suspeito: Indivíduo que apresentou doença febril aguda inespecífica, acompanhada de manifestações neurológicas de provável etiologia viral, compatíveis com meningite, encefalite ou paralisia flácida aguda. Destina-se à notificação de síndromes neurológicas para a vigilância de Febre do Nilo Ocidental, Dengue, Zika, Chikungunya, Febre Amarela (selvagem e vacinal) e outros vírus, como os da Encefalite de Saint Louis, Ilhéus, Mayaro, Oropouche, Rocio e do complexo das encefalites equinas (do Leste, do Oeste e Venezuelana).",
    sections,
});
