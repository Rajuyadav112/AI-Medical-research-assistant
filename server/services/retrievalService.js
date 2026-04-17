const axios = require('axios');
const xml2js = require('xml2js');

const fetchClinicalTrials = async (disease, queryStr) => {
  try {
    const combinedQuery = encodeURIComponent(`${disease} ${queryStr}`);
    // ClinicalTrials API v2
    const url = `https://clinicaltrials.gov/api/v2/studies?query.cond=${encodeURIComponent(disease)}&query.term=${encodeURIComponent(queryStr)}&filter.overallStatus=RECRUITING&pageSize=15&format=json`;
    const response = await axios.get(url);
    const studies = response.data.studies || [];
    
    return studies.map(study => {
      const p = study.protocolSection;
      return {
        source: 'ClinicalTrials.gov',
        title: p.identificationModule?.officialTitle || p.identificationModule?.briefTitle,
        status: p.statusModule?.overallStatus,
        conditions: p.conditionsModule?.conditions?.join(', '),
        location: p.contactsLocationsModule?.locations?.[0]?.city || 'Various',
        url: `https://clinicaltrials.gov/study/${p.identificationModule?.nctId}`,
        snippet: p.descriptionModule?.briefSummary || ''
      };
    }).slice(0, 10);
  } catch (err) {
    console.error('Error fetching ClinicalTrials:', err.message);
    return [];
  }
};

const fetchPubMed = async (query) => {
  try {
    // Step 1: esearch
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=10&sort=relevance&retmode=json`;
    const searchRes = await axios.get(searchUrl);
    const ids = searchRes.data.esearchresult.idlist;

    if (!ids || ids.length === 0) return [];

    // Step 2: efetch
    const fetchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${ids.join(',')}&retmode=xml`;
    const fetchRes = await axios.get(fetchUrl);
    
    // Parse XML
    const parser = new xml2js.Parser();
    const result = await parser.parseStringPromise(fetchRes.data);
    
    const extractText = (val) => {
      if (!val) return '';
      if (typeof val === 'string') return val;
      if (val._) return val._;
      if (typeof val === 'object') {
         // handle tags like { _: "Text", sup: ["2"] }
         return val._ || JSON.stringify(val);
      }
      return String(val);
    };

    const articles = result.PubmedArticleSet.PubmedArticle || [];
    return articles.map(article => {
      const medline = article.MedlineCitation[0];
      const articleData = medline.Article[0];
      
      const title = extractText(articleData.ArticleTitle?.[0]) || 'Unknown Title';
      const abstract = extractText(articleData.Abstract?.length ? articleData.Abstract[0].AbstractText?.[0] : null);
      
      return {
        source: 'PubMed',
        title: typeof title === 'string' ? title.replace(/[{}"']/g, '') : title,
        authors: articleData.AuthorList ? articleData.AuthorList[0].Author.map(a => extractText(a.LastName?.[0])).join(', ') : 'Unknown',
        year: extractText(articleData.Journal[0].JournalIssue[0].PubDate[0].Year?.[0]) || 'Unknown',
        snippet: typeof abstract === 'string' ? abstract.substring(0, 500) + '...' : '',
        url: `https://pubmed.ncbi.nlm.nih.gov/${extractText(medline.PMID[0])}/`
      };
    });
  } catch (err) {
    console.error('Error fetching PubMed:', err.message);
    return [];
  }
};

const fetchOpenAlex = async (query) => {
  try {
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=15&page=1&sort=relevance_score:desc`;
    const response = await axios.get(url);
    const works = response.data.results || [];
    return works.map(work => ({
      source: 'OpenAlex',
      title: work.title,
      authors: work.authorships.map(a => a.author.display_name).join(', '),
      year: work.publication_year,
      snippet: work.abstract_inverted_index ? 'Abstract available on source...' : '', // OpenAlex provides inverted index, not plain text abstract easily
      url: work.id
    })).filter(w => w.title);
  } catch (err) {
    console.error('Error fetching OpenAlex:', err.message);
    return [];
  }
};

module.exports = {
  fetchClinicalTrials,
  fetchPubMed,
  fetchOpenAlex
};
