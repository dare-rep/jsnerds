const homeCard = document.querySelector('#homepage');
const cards = document.querySelectorAll('.interceptor');
const learn = document.querySelector('#start-module-btn')

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('animate')
    }
  })
}, {root : homeCard})

cards.forEach(xd => {
  observer.observe(xd)
})

  const data = localStorage.getItem('level') || {level : 1};
  if(data.level > 0){
    learn.textContent = 'Continue Learning'
  }

 localStorage.setItem('level' , JSON.stringify(data))
learn.addEventListener('click'  , () =>{
  window.location.href = learn.dataset.link;
})
//console.log(observer)

//localStorage.removeItem('x-data')
//console.log(localStorage)