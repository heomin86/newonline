const { createClient } = require('@supabase/supabase-js')

// Supabase configuration
const supabaseUrl = 'https://wuaksulegbneshbnnhbb.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1YWtzdWxlZ2JuZXNoYm5uaGJiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDM2OTY5NywiZXhwIjoyMDY5OTQ1Njk3fQ.vP3qvMoegPWGaPF0ml4ql74Oqg2fOAIuR3ku__yfiCY'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createTestData() {
  console.log('Creating test data...')
  
  try {
    // Check if profiles table exists by trying to query it
    const { data: testQuery, error: testError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)

    if (testError) {
      console.error('Tables do not exist. Please run migrations first:', testError.message)
      console.log('\nTo fix this issue:')
      console.log('1. Go to Supabase Dashboard: https://supabase.com/dashboard/project/wuaksulegbneshbnnhbb')
      console.log('2. Go to SQL Editor')
      console.log('3. Execute the contents of supabase/migrations/20240101000001_initial_schema.sql')
      console.log('4. Then execute the contents of supabase/migrations/20240102000001_add_payments_table.sql')
      return
    }

    console.log('Database tables are available')

    // Create a test user first using Supabase Auth
    const testUserEmail = 'test-instructor@example.com'
    const testUserPassword = 'testpassword123'

    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: testUserEmail,
      password: testUserPassword,
      email_confirm: true,
      user_metadata: {
        full_name: 'Test Instructor',
        role: 'instructor'
      }
    })

    if (authError && authError.message !== 'User already registered') {
      console.error('Error creating auth user:', authError)
      return
    }

    const testUserId = authUser?.user?.id || 'existing-user-id'
    console.log('Auth user created or exists:', testUserId)

    // Update or create profile for the instructor
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: testUserId,
        full_name: 'Test Instructor',
        role: 'instructor',
        bio: 'Expert instructor for testing purposes'
      })
      .select()

    if (profileError) {
      console.error('Error creating profile:', profileError)
      // Try to find existing profiles instead
      const { data: existingProfiles } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'instructor')
        .limit(1)

      if (existingProfiles && existingProfiles.length > 0) {
        console.log('Using existing instructor profile:', existingProfiles[0])
        testUserId = existingProfiles[0].id
      } else {
        console.log('No instructor profiles found, cannot create lectures')
        return
      }
    } else {
      console.log('Created test profile:', profile)
    }

    // Find an instructor ID to use for creating lectures
    let instructorId = testUserId
    
    if (profileError) {
      // Try to find existing profiles instead
      const { data: existingProfiles } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'instructor')
        .limit(1)

      if (existingProfiles && existingProfiles.length > 0) {
        instructorId = existingProfiles[0].id
        console.log('Using existing instructor profile:', existingProfiles[0])
      } else {
        console.log('No instructor profiles found, cannot create lectures')
        return
      }
    }

    // Create test lectures
    const testLectures = [
      {
        title: 'Introduction to Web Development',
        description: 'Learn the basics of HTML, CSS, and JavaScript',
        instructor_id: instructorId,
        status: 'published',
        price: 49.99,
        difficulty_level: 1,
        tags: ['web', 'frontend', 'beginner']
      },
      {
        title: 'Advanced React Concepts',
        description: 'Master hooks, context, and state management in React',
        instructor_id: instructorId,
        status: 'published',
        price: 79.99,
        difficulty_level: 3,
        tags: ['react', 'javascript', 'advanced']
      },
      {
        title: 'Database Design Fundamentals',
        description: 'Learn how to design efficient and scalable databases',
        instructor_id: instructorId,
        status: 'published',
        price: 59.99,
        difficulty_level: 2,
        tags: ['database', 'sql', 'backend']
      }
    ]

    for (const lecture of testLectures) {
      const { data, error } = await supabase
        .from('lectures')
        .insert(lecture)
        .select()

      if (error) {
        console.error('Error creating lecture:', error)
      } else {
        console.log('Created lecture:', data[0]?.title)
      }
    }

    console.log('Test data creation completed!')

  } catch (error) {
    console.error('Unexpected error:', error)
  }
}

createTestData()