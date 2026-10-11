--
-- PostgreSQL database dump
--

\restrict SLaha63dSPTOmkrhGyNq7mT3vsRIwrC3yxXHqc7upSCVsavrtL2VdD9EmbCVb5I

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-10-11 14:25:23

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 230 (class 1259 OID 98397)
-- Name: analysis_results; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.analysis_results (
    analysis_id integer NOT NULL,
    resume_id integer NOT NULL,
    analysis_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 229 (class 1259 OID 98396)
-- Name: analysis_results_analysis_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.analysis_results_analysis_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5108 (class 0 OID 0)
-- Dependencies: 229
-- Name: analysis_results_analysis_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.analysis_results_analysis_id_seq OWNED BY public.analysis_results.analysis_id;


--
-- TOC entry 224 (class 1259 OID 98341)
-- Name: career_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.career_profiles (
    profile_id integer NOT NULL,
    target_career character varying(100) NOT NULL,
    experience_level character varying(50),
    experience_years integer,
    education_level character varying(100),
    major character varying(150),
    work_experience text,
    raw_text text,
    certifications text,
    projects text
);


--
-- TOC entry 223 (class 1259 OID 98340)
-- Name: career_profiles_profile_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.career_profiles_profile_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5109 (class 0 OID 0)
-- Dependencies: 223
-- Name: career_profiles_profile_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.career_profiles_profile_id_seq OWNED BY public.career_profiles.profile_id;


--
-- TOC entry 236 (class 1259 OID 106500)
-- Name: match_scores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.match_scores (
    match_score_id integer NOT NULL,
    analysis_id integer NOT NULL,
    profile_id integer NOT NULL,
    similarity_score numeric(5,4) NOT NULL,
    rank integer NOT NULL,
    CONSTRAINT match_scores_rank_check CHECK ((rank > 0)),
    CONSTRAINT match_scores_similarity_score_check CHECK (((similarity_score >= (0)::numeric) AND (similarity_score <= (1)::numeric)))
);


--
-- TOC entry 235 (class 1259 OID 106499)
-- Name: match_scores_match_score_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.match_scores_match_score_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5110 (class 0 OID 0)
-- Dependencies: 235
-- Name: match_scores_match_score_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.match_scores_match_score_id_seq OWNED BY public.match_scores.match_score_id;


--
-- TOC entry 228 (class 1259 OID 98379)
-- Name: profile_skills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profile_skills (
    profile_id integer NOT NULL,
    skill_id integer NOT NULL,
    importance_weight numeric(5,4) DEFAULT 1.0000 NOT NULL,
    CONSTRAINT profile_skills_importance_weight_check CHECK (((importance_weight >= (0)::numeric) AND (importance_weight <= (1)::numeric)))
);


--
-- TOC entry 234 (class 1259 OID 98441)
-- Name: recommendations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.recommendations (
    recommendation_id integer NOT NULL,
    analysis_id integer NOT NULL,
    type character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    provider_platform character varying(150),
    description text,
    url character varying(500),
    CONSTRAINT chk_recommendation_type CHECK (((type)::text = ANY ((ARRAY['Course'::character varying, 'Certification'::character varying, 'Project'::character varying, 'Training'::character varying])::text[])))
);


--
-- TOC entry 233 (class 1259 OID 98440)
-- Name: recommendations_recommendation_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.recommendations_recommendation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5111 (class 0 OID 0)
-- Dependencies: 233
-- Name: recommendations_recommendation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.recommendations_recommendation_id_seq OWNED BY public.recommendations.recommendation_id;


--
-- TOC entry 227 (class 1259 OID 98362)
-- Name: resume_skills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.resume_skills (
    resume_id integer NOT NULL,
    skill_id integer NOT NULL
);


--
-- TOC entry 222 (class 1259 OID 98322)
-- Name: resumes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.resumes (
    resume_id integer NOT NULL,
    user_id integer NOT NULL,
    file_name character varying(255) NOT NULL,
    cv_file_path character varying(500) NOT NULL,
    raw_text text,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 221 (class 1259 OID 98321)
-- Name: resumes_resume_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.resumes_resume_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5112 (class 0 OID 0)
-- Dependencies: 221
-- Name: resumes_resume_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.resumes_resume_id_seq OWNED BY public.resumes.resume_id;


--
-- TOC entry 232 (class 1259 OID 98419)
-- Name: skill_gaps; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.skill_gaps (
    gap_id integer NOT NULL,
    analysis_id integer NOT NULL,
    missing_skill_id integer NOT NULL
);


--
-- TOC entry 231 (class 1259 OID 98418)
-- Name: skill_gaps_gap_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.skill_gaps_gap_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5113 (class 0 OID 0)
-- Dependencies: 231
-- Name: skill_gaps_gap_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.skill_gaps_gap_id_seq OWNED BY public.skill_gaps.gap_id;


--
-- TOC entry 226 (class 1259 OID 98352)
-- Name: skills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.skills (
    skill_id integer NOT NULL,
    skill_name character varying(150) NOT NULL,
    category character varying(100)
);


--
-- TOC entry 225 (class 1259 OID 98351)
-- Name: skills_skill_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.skills_skill_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5114 (class 0 OID 0)
-- Dependencies: 225
-- Name: skills_skill_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.skills_skill_id_seq OWNED BY public.skills.skill_id;


--
-- TOC entry 220 (class 1259 OID 98306)
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    major character varying(100),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 219 (class 1259 OID 98305)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5115 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- TOC entry 4906 (class 2604 OID 98400)
-- Name: analysis_results analysis_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analysis_results ALTER COLUMN analysis_id SET DEFAULT nextval('public.analysis_results_analysis_id_seq'::regclass);


--
-- TOC entry 4903 (class 2604 OID 98344)
-- Name: career_profiles profile_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.career_profiles ALTER COLUMN profile_id SET DEFAULT nextval('public.career_profiles_profile_id_seq'::regclass);


--
-- TOC entry 4910 (class 2604 OID 106503)
-- Name: match_scores match_score_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_scores ALTER COLUMN match_score_id SET DEFAULT nextval('public.match_scores_match_score_id_seq'::regclass);


--
-- TOC entry 4909 (class 2604 OID 98444)
-- Name: recommendations recommendation_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recommendations ALTER COLUMN recommendation_id SET DEFAULT nextval('public.recommendations_recommendation_id_seq'::regclass);


--
-- TOC entry 4901 (class 2604 OID 98325)
-- Name: resumes resume_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resumes ALTER COLUMN resume_id SET DEFAULT nextval('public.resumes_resume_id_seq'::regclass);


--
-- TOC entry 4908 (class 2604 OID 98422)
-- Name: skill_gaps gap_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skill_gaps ALTER COLUMN gap_id SET DEFAULT nextval('public.skill_gaps_gap_id_seq'::regclass);


--
-- TOC entry 4904 (class 2604 OID 98355)
-- Name: skills skill_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skills ALTER COLUMN skill_id SET DEFAULT nextval('public.skills_skill_id_seq'::regclass);


--
-- TOC entry 4899 (class 2604 OID 98309)
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- TOC entry 4932 (class 2606 OID 98407)
-- Name: analysis_results analysis_results_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analysis_results
    ADD CONSTRAINT analysis_results_pkey PRIMARY KEY (analysis_id);


--
-- TOC entry 4922 (class 2606 OID 98350)
-- Name: career_profiles career_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.career_profiles
    ADD CONSTRAINT career_profiles_pkey PRIMARY KEY (profile_id);


--
-- TOC entry 4940 (class 2606 OID 106512)
-- Name: match_scores match_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT match_scores_pkey PRIMARY KEY (match_score_id);


--
-- TOC entry 4930 (class 2606 OID 98385)
-- Name: profile_skills profile_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_skills
    ADD CONSTRAINT profile_skills_pkey PRIMARY KEY (profile_id, skill_id);


--
-- TOC entry 4938 (class 2606 OID 98453)
-- Name: recommendations recommendations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT recommendations_pkey PRIMARY KEY (recommendation_id);


--
-- TOC entry 4928 (class 2606 OID 98368)
-- Name: resume_skills resume_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resume_skills
    ADD CONSTRAINT resume_skills_pkey PRIMARY KEY (resume_id, skill_id);


--
-- TOC entry 4920 (class 2606 OID 98334)
-- Name: resumes resumes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resumes
    ADD CONSTRAINT resumes_pkey PRIMARY KEY (resume_id);


--
-- TOC entry 4934 (class 2606 OID 98427)
-- Name: skill_gaps skill_gaps_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skill_gaps
    ADD CONSTRAINT skill_gaps_pkey PRIMARY KEY (gap_id);


--
-- TOC entry 4924 (class 2606 OID 98359)
-- Name: skills skills_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skills
    ADD CONSTRAINT skills_pkey PRIMARY KEY (skill_id);


--
-- TOC entry 4926 (class 2606 OID 98361)
-- Name: skills skills_skill_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skills
    ADD CONSTRAINT skills_skill_name_key UNIQUE (skill_name);


--
-- TOC entry 4936 (class 2606 OID 98429)
-- Name: skill_gaps uq_analysis_missing_skill; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skill_gaps
    ADD CONSTRAINT uq_analysis_missing_skill UNIQUE (analysis_id, missing_skill_id);


--
-- TOC entry 4942 (class 2606 OID 106514)
-- Name: match_scores uq_match_analysis_profile; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT uq_match_analysis_profile UNIQUE (analysis_id, profile_id);


--
-- TOC entry 4944 (class 2606 OID 106516)
-- Name: match_scores uq_match_analysis_rank; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT uq_match_analysis_rank UNIQUE (analysis_id, rank);


--
-- TOC entry 4916 (class 2606 OID 98320)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 4918 (class 2606 OID 98318)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 4950 (class 2606 OID 98408)
-- Name: analysis_results fk_analysis_resume; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.analysis_results
    ADD CONSTRAINT fk_analysis_resume FOREIGN KEY (resume_id) REFERENCES public.resumes(resume_id) ON DELETE CASCADE;


--
-- TOC entry 4954 (class 2606 OID 106517)
-- Name: match_scores fk_match_analysis; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT fk_match_analysis FOREIGN KEY (analysis_id) REFERENCES public.analysis_results(analysis_id) ON DELETE CASCADE;


--
-- TOC entry 4955 (class 2606 OID 106522)
-- Name: match_scores fk_match_profile; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_scores
    ADD CONSTRAINT fk_match_profile FOREIGN KEY (profile_id) REFERENCES public.career_profiles(profile_id);


--
-- TOC entry 4948 (class 2606 OID 98386)
-- Name: profile_skills fk_profile_skills_profile; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_skills
    ADD CONSTRAINT fk_profile_skills_profile FOREIGN KEY (profile_id) REFERENCES public.career_profiles(profile_id) ON DELETE CASCADE;


--
-- TOC entry 4949 (class 2606 OID 98391)
-- Name: profile_skills fk_profile_skills_skill; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_skills
    ADD CONSTRAINT fk_profile_skills_skill FOREIGN KEY (skill_id) REFERENCES public.skills(skill_id) ON DELETE CASCADE;


--
-- TOC entry 4953 (class 2606 OID 98454)
-- Name: recommendations fk_recommendation_analysis; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT fk_recommendation_analysis FOREIGN KEY (analysis_id) REFERENCES public.analysis_results(analysis_id) ON DELETE CASCADE;


--
-- TOC entry 4946 (class 2606 OID 98369)
-- Name: resume_skills fk_resume_skills_resume; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resume_skills
    ADD CONSTRAINT fk_resume_skills_resume FOREIGN KEY (resume_id) REFERENCES public.resumes(resume_id) ON DELETE CASCADE;


--
-- TOC entry 4947 (class 2606 OID 98374)
-- Name: resume_skills fk_resume_skills_skill; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resume_skills
    ADD CONSTRAINT fk_resume_skills_skill FOREIGN KEY (skill_id) REFERENCES public.skills(skill_id) ON DELETE CASCADE;


--
-- TOC entry 4945 (class 2606 OID 98335)
-- Name: resumes fk_resume_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resumes
    ADD CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- TOC entry 4951 (class 2606 OID 98430)
-- Name: skill_gaps fk_skill_gap_analysis; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skill_gaps
    ADD CONSTRAINT fk_skill_gap_analysis FOREIGN KEY (analysis_id) REFERENCES public.analysis_results(analysis_id) ON DELETE CASCADE;


--
-- TOC entry 4952 (class 2606 OID 98435)
-- Name: skill_gaps fk_skill_gap_skill; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.skill_gaps
    ADD CONSTRAINT fk_skill_gap_skill FOREIGN KEY (missing_skill_id) REFERENCES public.skills(skill_id) ON DELETE CASCADE;


-- Completed on 2026-10-11 14:25:23

--
-- PostgreSQL database dump complete
--

\unrestrict SLaha63dSPTOmkrhGyNq7mT3vsRIwrC3yxXHqc7upSCVsavrtL2VdD9EmbCVb5I

