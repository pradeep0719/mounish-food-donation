// Initialize Supabase client
const supabase = window.supabase.createClient(
  'https://eofmryfgznqhafxesapu.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvZm1yeWZnem5xaGFmeGVzYXB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDI0NDU0MzUsImV4cCI6MjA1ODAyMTQzNX0.N3AkL95lhavUCVVdEfy3A7_HLkv6cFQiwUf5OmaesW0'
);

console.log("hello");

async function requireAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = 'login.html';
  }
}

async function updateNav() {
  const { data: { session } } = await supabase.auth.getSession();
  const nav = document.querySelector('nav');
  if (session) {
    nav.innerHTML += '<a href="profile.html">Profile</a> <a href="#" id="logout">Logout</a>';
    document.getElementById('logout').addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = 'login.html';
    });
  } else {
    nav.innerHTML += '<a href="login.html">Login/Signup</a>';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const video = document.querySelector('.video-background');
  if (video) {
    video.addEventListener('error', function () {
      document.body.classList.add('no-video');
    });

    setTimeout(function () {
      if (video.readyState < 3) {
        document.body.classList.add('no-video');
      }
    }, 2000);
  }
});

function showMessage(msg, isError = false) {
  const messageDiv = document.getElementById('message');
  if (messageDiv) {
    messageDiv.textContent = msg;
    messageDiv.style.color = isError ? 'red' : 'green';
  }
}

async function signUp() {
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) {
    showMessage('Error signing up: ' + error.message, true);
  } else {
    showMessage('Please check your email to confirm your account.');
  }
}

async function signIn() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    showMessage('Error signing in: ' + error.message, true);
  } else {
    window.location.href = 'index.html';
  }
}

async function postDonation() {
  const foodType = document.getElementById('food_type').value;
  const quantity = document.getElementById('quantity').value;
  const location = document.getElementById('location').value;
  const expiryDate = document.getElementById('expiry_date').value;
  const contactInfo = document.getElementById('contact_info').value;
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('donations')
    .insert([{ user_id: user.id, food_type: foodType, quantity, location, expiry_date: expiryDate, contact_info: contactInfo }]);
  if (error) {
    showMessage('Error posting donation: ' + error.message, true);
  } else {
    showMessage('Donation posted successfully!');
    document.getElementById('donate-form').reset();
  }
}

async function postRequest() {
  const foodType = document.getElementById('food_type').value;
  const quantity = document.getElementById('quantity').value;
  const location = document.getElementById('location').value;
  const contactInfo = document.getElementById('contact_info').value;
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('requests')
    .insert([{ user_id: user.id, food_type: foodType, quantity, location, contact_info: contactInfo }]);
  if (error) {
    showMessage('Error posting request: ' + error.message, true);
  } else {
    showMessage('Request posted successfully!');
    document.getElementById('request-form').reset();
  }
}

async function loadDonations() {
  const list = document.getElementById('donations-list');
  list.innerHTML = '';
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .eq('status', 'available');

  if (error) {
    console.error('Error fetching donations:', error.message);
  } else {
    data.forEach(donation => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <p><strong>Food:</strong> ${donation.food_type}</p>
        <p><strong>Quantity:</strong> ${donation.quantity}</p>
        <p><strong>Location:</strong> ${donation.location}</p>
        <p><strong>Expiry:</strong> ${donation.expiry_date || 'N/A'}</p>
        <p><strong>Contact:</strong> ${donation.contact_info}</p>
      `;
      list.appendChild(div);
    });
  }
}

async function loadRequests() {
  const { data, error } = await supabase
    .from('requests')
    .select('*')
    .eq('status', 'open');

  if (error) {
    console.error('Error fetching requests:', error.message);
  } else {
    const list = document.getElementById('requests-list');
    data.forEach(request => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <p><strong>Food:</strong> ${request.food_type}</p>
        <p><strong>Quantity:</strong> ${request.quantity}</p>
        <p><strong>Location:</strong> ${request.location}</p>
        <p><strong>Contact:</strong> ${request.contact_info}</p>
      `;
      list.appendChild(div);
    });
  }
}

async function loadProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  document.getElementById('user-info').innerHTML = `<p>Email: ${user.email}</p>`;

  const { data: donations, error: donError } = await supabase
    .from('donations')
    .select('*')
    .eq('user_id', user.id);

  if (donError) {
    console.error('Error fetching donations:', donError.message);
  } else {
    const donList = document.getElementById('user-donations');
    donations.forEach(donation => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <p><strong>Food:</strong> ${donation.food_type}</p>
        <p><strong>Quantity:</strong> ${donation.quantity}</p>
        <p><strong>Status:</strong> ${donation.status}</p>
      `;

      if (donation.status === 'available') {
        const btn = document.createElement('button');
        btn.textContent = 'Mark as Claimed';
        btn.addEventListener('click', async () => {
          const { error } = await supabase
            .from('donations')
            .update({ status: 'claimed' })
            .eq('id', donation.id);

          if (error) {
            console.error('Error updating donation:', error.message);
          } else {
            div.remove();
          }
        });
        div.appendChild(btn);
      }

      donList.appendChild(div);
    });
  }

  const { data: requests, error: reqError } = await supabase
    .from('requests')
    .select('*')
    .eq('user_id', user.id);

  if (reqError) {
    console.error('Error fetching requests:', reqError.message);
  } else {
    const reqList = document.getElementById('user-requests');
    requests.forEach(request => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <p><strong>Food:</strong> ${request.food_type}</p>
        <p><strong>Quantity:</strong> ${request.quantity}</p>
        <p><strong>Status:</strong> ${request.status}</p>
        <button onclick="updateRequestStatus(${request.id}, 'fulfilled')">Mark as Fulfilled</button>
      `;
      reqList.appendChild(div);
    });
  }
}

async function updateDonationStatus(donationId, newStatus) {
  const { error } = await supabase
    .from('donations')
    .update({ status: newStatus })
    .eq('id', donationId);
  if (error) {
    console.error('Error updating status:', error.message);
  } else {
    location.reload();
  }
}

async function updateRequestStatus(requestId, newStatus) {
  const { error } = await supabase
    .from('requests')
    .update({ status: newStatus })
    .eq('id', requestId);
  if (error) {
    console.error('Error updating status:', error.message);
  } else {
    location.reload();
  }
}