window.NFR_CONTACT_EMAIL="rich@nextfrontierrealty.com";const $=id=>document.getElementById(id);$('year').textContent=new Date().getFullYear();$('menu').addEventListener('click',()=> $('navlinks').classList.toggle('open'));document.querySelectorAll('#navlinks a').forEach(a=>a.addEventListener('click',()=>$('navlinks').classList.remove('open')));function updateCap(){const price=Number($('price').value),noi=Number($('noi').value);$('cap').textContent=price>0?(100*noi/price).toFixed(2)+'%':'—'}['price','noi'].forEach(id=>$(id).addEventListener('input',updateCap));function datePlus(str,days){if(!str)return 'Select a date';const [y,m,d]=str.split('-').map(Number);const date=new Date(Date.UTC(y,m-1,d+days));return date.toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'})}$('closeDate').addEventListener('change',e=>{$('d45').textContent=datePlus(e.target.value,45);$('d180').textContent=datePlus(e.target.value,180)});document.querySelectorAll('[data-market]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-market]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');$('marketChoice').textContent='Exploring: '+b.dataset.market+', Texas'}));function setInterest(value){$('interest').value=value;location.hash='contact'}document.querySelectorAll('[data-interest]').forEach(a=>a.addEventListener('click',()=>setInterest(a.dataset.interest)));document.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>setInterest(b.dataset.topic)));async function sendInquiryEmail(inquiry) {
  const response = await fetch('https://formsubmit.co/ajax/nextfrontierholdings@gmail.com', {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Accept: 'application/json'},
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      ...inquiry,
      _subject: 'Next Frontier Realty investment inquiry',
      _template: 'table'
    })
  });
  const result = await response.json();
  if (!response.ok || String(result.success) !== 'true' || /activat|confirm.*email/i.test(result.message || '')) {
    throw new Error('Email delivery could not be confirmed');
  }
}

async function submitHubSpotInquiry(inquiry) {
  const [firstName, ...lastName] = inquiry.name.trim().split(/\s+/);
  const message = [
    `Area of interest: ${inquiry.interest}`,
    inquiry.phone && `Phone: ${inquiry.phone}`,
    inquiry.criteria && `Investment budget / target area: ${inquiry.criteria}`,
    inquiry.message && `Objectives: ${inquiry.message}`
  ].filter(Boolean).join('\n');
  const fields = {
    firstname: firstName,
    lastname: lastName.join(' '),
    email: inquiry.email,
    message
  };
  const response = await fetch(
    'https://api.hsforms.com/submissions/v3/integration/submit/248229152/0669812c-ca87-428c-90c1-be76f595024f',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        fields: Object.entries(fields).filter(([, value]) => value).map(([name, value]) => ({name, value})),
        context: {pageUri: location.origin + location.pathname, pageName: document.title}
      })
    }
  );
  if (!response.ok) throw new Error('HubSpot submission could not be confirmed');
}

$('leadForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = $('inquiryStatus');
  button.disabled = true;
  status.textContent = 'Sending your inquiry…';

  try {
    const inquiry = Object.fromEntries(new FormData(form));
    const deliveries = await Promise.allSettled([
      submitHubSpotInquiry(inquiry),
      sendInquiryEmail(inquiry)
    ]);
    if (deliveries.every(delivery => delivery.status === 'rejected')) {
      status.textContent = 'We could not confirm your submission. Please try again later or call (512) 994-0154.';
      return;
    }
    status.textContent = 'Thank you. Your inquiry has been submitted.';
    window.nfrTrack?.('generate_lead', {lead_type: 'property_inquiry'});
    form.reset();
  } finally {
    button.disabled = false;
  }
});

$('investorForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.target,button=form.querySelector('button[type="submit"]'),status=$('investorStatus'),fd=new FormData(form);button.disabled=true;status.textContent='Submitting registration…';try{const data=Object.fromEntries(fd);data.asset=fd.getAll('asset').join(', ');data._subject='Next Frontier Investor Network registration';data._template='table';const response=await fetch('https://formsubmit.co/ajax/nextfrontierholdings@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok||String(result.success)!=='true'||/activat|confirm.*email/i.test(result.message||''))throw Error('Submission unavailable');status.textContent='Thank you. Your registration has been submitted.';window.nfrTrack?.('generate_lead',{lead_type:'investor_registration'});form.reset()}catch(error){status.textContent='We could not confirm your registration. Please try again or call (512) 994-0154.'}finally{button.disabled=false}});
