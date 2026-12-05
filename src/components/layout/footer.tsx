export function Footer() {
  return (
    <div className='flex justify-between p-4 text-slate-500 text-semibold border-t border-slate-200 bg-white text-[13px]'>
      <div>
        <span>
          &copy; {new Date().getFullYear()}. Developed with ❤️ by{' '}
          <a
            href='https://amelia-iky.github.io/'
            target='_blank'
            className='text-blue-500 hover:underline hover:underline-offset-2 hover:cursor-pointer'
          >
            Amelia
          </a>
        </span>
      </div>

      <div>
        <span>Version 0.1</span>
      </div>
    </div>
  );
}
